"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MintaroProfile } from "../lib/profileClient";
import { resolveRouteForRole } from "../lib/profileRoutes";
import { saveProfileForAddress, type ProfileDraft } from "../lib/profileService";

type ProfileFormState = {
  name: string;
  bio: string;
  role: "client" | "freelancer";
  skillsText: string;
  requirementsText: string;
  website: string;
};

const emptyState: ProfileFormState = {
  name: "",
  bio: "",
  role: "freelancer",
  skillsText: "",
  requirementsText: "",
  website: "",
};

export const PROFILE_FORM_TITLE_ID = "profile-form-title";
export const PROFILE_FORM_DESCRIPTION_ID = "profile-form-description";

type ProfileFormProps = {
  address: string;
  initialProfile?: MintaroProfile | null;
  initialCid?: string | null;
  initialImageUrl?: string | null;
  loadingProfile?: boolean;
  onSavingChange?: (saving: boolean) => void;
  onSuccess?: (result: { profile: MintaroProfile; cid: string }) => void;
};

function asCommaList(values: string[] | undefined | null): string {
  if (!values || values.length === 0) {
    return "";
  }
  return values.join(", ");
}

function splitLines(value: string) {
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export default function ProfileForm({
  address,
  initialProfile,
  initialCid,
  initialImageUrl,
  loadingProfile = false,
  onSavingChange,
  onSuccess,
}: ProfileFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<ProfileFormState>(() => {
    if (!initialProfile) {
      return emptyState;
    }
    return {
      name: initialProfile.name ?? "",
      bio: initialProfile.bio ?? "",
      role: initialProfile.role ?? "freelancer",
      skillsText: asCommaList(initialProfile.skills),
      requirementsText: asCommaList(initialProfile.requirements),
      website: initialProfile.website ?? "",
    };
  });
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cid, setCid] = useState<string | null>(initialCid ?? null);
  const [imagePreview, setImagePreview] = useState<string | null>(initialImageUrl ?? null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    setForm((prev) => {
      if (!initialProfile) {
        return {
          ...emptyState,
          role: prev.role ?? "freelancer",
        };
      }
      return {
        name: initialProfile.name ?? "",
        bio: initialProfile.bio ?? "",
        role: initialProfile.role ?? "freelancer",
        skillsText: asCommaList(initialProfile.skills),
        requirementsText: asCommaList(initialProfile.requirements),
        website: initialProfile.website ?? "",
      };
    });
    setCid(initialCid ?? null);
    setImagePreview(initialImageUrl ?? null);
    setImageFile(null);
  }, [initialProfile, initialCid, initialImageUrl]);

  useEffect(() => {
    setError(null);
    setStatusMessage(null);
  }, [form.name, form.bio, form.role, form.skillsText, form.requirementsText, form.website, imageFile]);

  useEffect(() => {
    if (onSavingChange) {
      onSavingChange(saving);
    }
  }, [saving, onSavingChange]);

  const handleInput =
    (key: keyof ProfileFormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { value } = event.target;
      setForm((prev) => ({ ...prev, [key]: value }));
    };

  const handleRoleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value === "client" ? "client" : "freelancer";
    setForm((prev) => ({ ...prev, role: value }));
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!address) {
      setError("Connect your wallet to save a profile.");
      return;
    }

    const trimmedWebsite = form.website.trim();
    const draft: ProfileDraft = {
      role: form.role,
      name: form.name.trim(),
      bio: form.bio.trim(),
      skills: splitLines(form.skillsText),
      requirements: splitLines(form.requirementsText),
      website: trimmedWebsite || undefined,
      image:
        imagePreview && imageFile
          ? {
              dataUrl: imagePreview,
              fileName: imageFile.name ?? `profile-${address}.png`,
              mimeType: imageFile.type ?? "image/png",
            }
          : null,
    };

    try {
      setSaving(true);
      setError(null);
      setStatusMessage("Saving profile to Filecoin...");

      const { profile, cid: storedCid, provider } = await saveProfileForAddress(address, draft);
      setCid(storedCid);
      setStatusMessage("Profile saved and pinned to Filecoin");

      // Ensure local state mirrors what was persisted.
      setForm({
        name: profile.name ?? "",
        bio: profile.bio ?? "",
        role: profile.role ?? "freelancer",
        skillsText: asCommaList(profile.skills),
        requirementsText: asCommaList(profile.requirements),
        website: profile.website ?? "",
      });

      if (provider && process.env.NODE_ENV !== "production") {
        console.debug(`Profile stored via ${provider}`, storedCid);
      }
      if (onSuccess) {
        onSuccess({ profile, cid: storedCid });
      }
      const destination = resolveRouteForRole(profile.role);
      router.replace(destination);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to save profile";
      setError(message);
      setStatusMessage(null);
    } finally {
      setSaving(false);
    }
  };

  const previewSkills = useMemo(() => splitLines(form.skillsText), [form.skillsText]);
  const previewRequirements = useMemo(
    () => splitLines(form.requirementsText),
    [form.requirementsText]
  );

  return (
    <div className="flex h-full flex-col">
      <header className="mb-6 space-y-3">
        <h1 id={PROFILE_FORM_TITLE_ID} className="text-2xl font-semibold text-neutral-100">
          Complete your Mintaro profile
        </h1>
        <p id={PROFILE_FORM_DESCRIPTION_ID} className="text-sm text-neutral-400">
          Share who you are, what you work on, and what you need. Your details are stored on Filecoin
          via Lighthouse or Web3.Storage so they stay portable across the marketplace.
        </p>
        {cid ? (
          <p className="text-xs text-emerald-400">Stored at CID: {cid}</p>
        ) : null}
      </header>

      <form
        onSubmit={handleSubmit}
        aria-labelledby={PROFILE_FORM_TITLE_ID}
        aria-describedby={PROFILE_FORM_DESCRIPTION_ID}
        className="grid flex-1 gap-8 overflow-y-auto lg:grid-cols-[2fr_1.2fr]"
      >
        <section className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-neutral-300">Display name</label>
            <input
              value={form.name}
              onChange={handleInput("name")}
              placeholder="e.g. Ada Lovelace"
              className="mt-2 w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-300">Bio</label>
            <textarea
              value={form.bio}
              onChange={handleInput("bio")}
              rows={4}
              placeholder="Short description about your experience and interests"
              className="mt-2 w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-neutral-300">Marketplace role</label>
              <select
                value={form.role}
                onChange={handleRoleChange}
                className="mt-2 w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="freelancer">Freelancer / gig hunter</option>
                <option value="client">Client / hiring</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300">
                Website or portfolio (optional)
              </label>
              <input
                value={form.website}
                onChange={handleInput("website")}
                placeholder="https://"
                className="mt-2 w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-neutral-300">
                Skills / focus areas (comma separated)
              </label>
              <textarea
                value={form.skillsText}
                onChange={handleInput("skillsText")}
                rows={3}
                placeholder="Smart contracts, UI systems, security reviews"
                className="mt-2 w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300">
                What are you looking for? (comma separated)
              </label>
              <textarea
                value={form.requirementsText}
                onChange={handleInput("requirementsText")}
                rows={3}
                placeholder="Looking for DeFi builds, prefer milestone payouts"
                className="mt-2 w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-300">
              Profile image (stored alongside your metadata)
            </label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
              className="mt-2 w-full text-sm text-neutral-400 file:mr-4 file:rounded-xl file:border-0 file:bg-neutral-800 file:px-4 file:py-2 file:text-neutral-200 hover:file:bg-neutral-700"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-neutral-900 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save profile"}
            </button>
            {loadingProfile ? (
              <span className="text-xs text-neutral-500">Loading stored data.</span>
            ) : null}
            {statusMessage ? (
              <span className="text-xs text-emerald-400">{statusMessage}</span>
            ) : null}
            {error ? <span className="text-xs text-red-400">{error}</span> : null}
          </div>
        </section>

        <aside className="space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
          <h2 className="text-lg font-semibold text-neutral-200">Preview</h2>
          <p className="text-xs text-neutral-400">
            This is how hiring partners or freelancers will see you.
          </p>
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="relative h-28 w-28 overflow-hidden rounded-full border border-neutral-800 bg-neutral-800">
              {imagePreview ? (
                <Image src={imagePreview} alt="Profile preview" fill className="object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-sm text-neutral-500">
                  No image
                </span>
              )}
            </div>
            <div>
              <h3 className="text-xl font-semibold text-neutral-100">
                {form.name || "Your name"}
              </h3>
              <p className="mt-1 text-xs uppercase tracking-wide text-emerald-400">
                {form.role === "client" ? "Client" : "Freelancer"}
              </p>
              <p className="mt-3 text-sm text-neutral-300">
                {form.bio || "Share a short introduction to show what you bring."}
              </p>
            </div>
            <div className="w-full space-y-3 text-left text-sm">
              {previewSkills.length > 0 ? (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Skills
                  </h4>
                  <ul className="mt-1 flex flex-wrap gap-2">
                    {previewSkills.map((skill) => (
                      <li
                        key={skill}
                        className="rounded-full border border-neutral-800 px-3 py-1 text-xs text-neutral-300"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {previewRequirements.length > 0 ? (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    {form.role === "client" ? "Project needs" : "Offers"}
                  </h4>
                  <ul className="mt-1 flex flex-wrap gap-2">
                    {previewRequirements.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-neutral-800 px-3 py-1 text-xs text-neutral-300"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {form.website ? (
                <Link
                  href={form.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-xs text-emerald-400 hover:text-emerald-300"
                >
                  Visit website
                </Link>
              ) : null}
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
