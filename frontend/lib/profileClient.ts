export interface MintaroProfile {
  address: string;
  name: string;
  bio: string;
  role: "client" | "freelancer";
  skills: string[];
  requirements: string[];
  website?: string;
  imageFileName?: string | null;
  updatedAt: string;
}

export interface ProfileFetchResponse {
  profile: MintaroProfile;
  cid: string;
  imageUrl: string | null;
  provider: StorageProvider;
}

export type StorageProvider = "web3" | "lighthouse";

export interface StoredProfileReference {
  cid: string;
  provider?: StorageProvider;
}

export const profileLocalKey = (address: string) => `mintaro-profile-${address}`;

function parseProvider(value?: string | null): StorageProvider | undefined {
  if (!value) return undefined;
  const lower = value.toLowerCase();
  return lower === "lighthouse" || lower === "web3" ? lower : undefined;
}

export function readStoredCid(address: string): StoredProfileReference | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(profileLocalKey(address));
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === "string") {
      return { cid: parsed };
    }
    if (parsed && typeof parsed.cid === "string") {
      return {
        cid: parsed.cid,
        provider: parseProvider(parsed.provider),
      };
    }
  } catch (error) {
    // legacy plain string
    return { cid: raw };
  }

  // fallback if structure unexpected
  return { cid: raw };
}

export function persistProfileCid(
  address: string,
  cid: string,
  provider?: StorageProvider
) {
  if (typeof window === "undefined") return;
  const payload = JSON.stringify({ cid, provider });
  window.localStorage.setItem(profileLocalKey(address), payload);
}

export async function fetchProfileFromCid(
  address: string,
  cid: string,
  providerOverride?: StorageProvider
): Promise<ProfileFetchResponse> {
  const preferred =
    providerOverride ||
    parseProvider(process.env.NEXT_PUBLIC_PROFILE_STORAGE_PROVIDER) ||
    "web3";

  const order: StorageProvider[] = [preferred];
  const alternate: StorageProvider = preferred === "lighthouse" ? "web3" : "lighthouse";
  if (!order.includes(alternate)) {
    order.push(alternate);
  }

  let lastError: Error | null = null;
  for (const provider of order) {
    try {
      const response = await fetch(
        `/api/profile?cid=${cid}&address=${address}&provider=${provider}`,
        {
          cache: "no-store",
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          continue;
        }
        const message = await response.text().catch(() => response.statusText);
        throw new Error(message || `Failed to fetch profile using ${provider}`);
      }

      const data = (await response.json()) as ProfileFetchResponse;
      return { ...data, provider: data.provider ?? provider };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
    }
  }

  throw lastError ?? new Error("Profile not found");
}
