/* frontend/app/api/profile/route.ts */
import { NextResponse } from "next/server";

/** ------------------ Types ------------------ **/
type ProfileImageIn = {
  dataUrl: string;       // data:image/png;base64,...
  fileName?: string;     // suggested name
  mimeType?: string;     // e.g. image/png
} | null;

type ProfileInput = {
  address: string;
  name: string;
  bio: string;
  role: string;
  skills: string;
  requirements: string;
  website?: string;
  image: ProfileImageIn;
};

type ProfileJson = {
  address: string;
  name: string;
  bio: string;
  role: string;
  skills: string;
  requirements: string;
  website?: string | null;
  imageFileName?: string | null;  // used by Web3.Storage directory layout
  imageCid?: string | null;       // used by Lighthouse separate file upload
  updatedAt: string;
};

/** ------------------ Config ------------------ **/
const LIGHTHOUSE_UPLOAD_URL = "https://upload.lighthouse.storage/api/v0/add";
const LIGHTHOUSE_GATEWAYS = [
  "https://gateway.lighthouse.storage/ipfs",
  "https://cloudflare-ipfs.com/ipfs",
  "https://ipfs.io/ipfs",
];

const W3S_GATEWAYS = [
  "https://w3s.link/ipfs",
  "https://dweb.link/ipfs",
  "https://cloudflare-ipfs.com/ipfs",
];

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function getProviderFromQueryOrEnv(url: URL) {
  const q = url.searchParams.get("provider")?.toLowerCase();
  if (q === "web3" || q === "web3.storage" || q === "w3s") return "web3";
  if (q === "lighthouse") return "lighthouse";
  // env fallback
  const envPref = (process.env.NEXT_PUBLIC_PROFILE_STORAGE_PROVIDER || "").toLowerCase();
  if (envPref.includes("web3")) return "web3";
  if (envPref.includes("lighthouse")) return "lighthouse";
  // if tokens suggest a default
  if (process.env.WEB3_STORAGE_TOKEN) return "web3";
  if (process.env.LIGHTHOUSE_API_KEY) return "lighthouse";
  return "web3"; // safe default in dev
}

/** ------------------ Helpers ------------------ **/
function buildProfileJson(input: ProfileInput, imageCid?: string): string {
  const payload: ProfileJson = {
    address: input.address,
    name: input.name,
    bio: input.bio,
    role: input.role,
    skills: input.skills,
    requirements: input.requirements,
    website: input.website || null,
    imageFileName: input.image?.fileName ?? null,
    imageCid: imageCid ?? null,
    updatedAt: new Date().toISOString(),
  };
  return JSON.stringify(payload, null, 2);
}

function parseDataUrl(dataUrl: string) {
  const [meta, b64] = dataUrl.split(",");
  const mimeMatch = /^data:([^;]+);base64$/.exec(meta || "");
  return { mime: mimeMatch?.[1] || "", base64: b64 || "" };
}

function ensureLighthouseKey(): string {
  const key = process.env.LIGHTHOUSE_API_KEY;
  if (!key) throw new Error("Missing LIGHTHOUSE_API_KEY");
  return key;
}

function ensureW3sToken(): string {
  const token = process.env.WEB3_STORAGE_TOKEN;
  if (!token) throw new Error("Missing WEB3_STORAGE_TOKEN");
  return token;
}

/** ------------------ Naming Helpers ------------------ **/
async function getNextProfileFileName(role: string | undefined) {
  const normalizedRole = (role || "").toLowerCase();
  const baseName = normalizedRole.includes("client") ? "client" : "freelancer";
  let nextIndex = 1;
  const key = process.env.LIGHTHOUSE_API_KEY;

  // Profiles are versioned by marketplace role so file groups stay readable in dashboards.
  if (key) {
    try {
      const response = await fetch("https://api.lighthouse.storage/api/v0/user/files", {
        method: "GET",
        headers: { Authorization: `Bearer ${key}` },
      });
      if (response.ok) {
        const payload = await response.json();
        const items: Array<{ fileName?: string }> = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.fileList)
            ? payload.fileList
            : Array.isArray(payload)
              ? payload
              : [];
        // Detect the highest numeric suffix for the role-specific files so the next upload increments sequentially.
        const indices = items
          .map((item) => item?.fileName || "")
          .filter((name) => typeof name === "string" && name.startsWith(`${baseName}_`))
          .map((name) => {
            const withoutPrefix = name.slice(baseName.length + 1);
            const numericPart = withoutPrefix.split(".")[0];
            const parsed = parseInt(numericPart, 10);
            return Number.isFinite(parsed) ? parsed : NaN;
          })
          .filter((value) => Number.isFinite(value));
        if (indices.length > 0) {
          nextIndex = Math.max(...(indices as number[])) + 1;
        }
      } else {
        console.warn("Lighthouse file listing failed:", response.status, response.statusText);
      }
    } catch (error) {
      console.warn("Lighthouse file listing error:", error);
    }
  } else {
    console.warn("Lighthouse API key missing; defaulting profile index to 1");
  }

  const fileName = `${baseName}_${nextIndex}.json`;
  // Works with both storage providers because the same deterministic fileName is reused regardless of backend target.
  return { baseName, index: nextIndex, fileName };
}

/** ------------------ Storage: Lighthouse ------------------ **/
async function uploadImageToLighthouse(image: NonNullable<ProfileImageIn>) {
  const { base64, mime } = parseDataUrl(image.dataUrl);
  const blob = new Blob([Buffer.from(base64, "base64")], { type: image.mimeType || mime || "application/octet-stream" });

  const form = new FormData();
  form.append("file", blob, image.fileName || "profile.png");

  const res = await fetch(LIGHTHOUSE_UPLOAD_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${ensureLighthouseKey()}` },
    body: form,
  });
  if (!res.ok) throw new Error(`Lighthouse image upload failed: ${await res.text()}`);
  const out = await res.json() as any;
  const cid: string | undefined = out?.data?.Hash || out?.Hash;
  if (!cid) throw new Error("Lighthouse did not return an image CID");
  return cid;
}

async function uploadJsonToLighthouse(json: string, fileName: string) {
  const form = new FormData();
  form.append("file", new Blob([json], { type: "application/json" }), fileName);
  const res = await fetch(LIGHTHOUSE_UPLOAD_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${ensureLighthouseKey()}` },
    body: form,
  });
  if (!res.ok) throw new Error(`Lighthouse JSON upload failed: ${await res.text()}`);
  const out = await res.json() as any;
  const cid: string | undefined = out?.data?.Hash || out?.Hash;
  if (!cid) throw new Error("Lighthouse did not return a CID");
  return cid;
}

/** ------------------ Storage: Web3.Storage ------------------ **/
async function uploadToWeb3Storage(payload: ProfileInput, profileFileName: string) {
  const { Web3Storage, File } = await import("web3.storage");
  const client = new Web3Storage({ token: ensureW3sToken() });

  const files: File[] = [];
  const json = buildProfileJson(payload, undefined);
  files.push(new File([json], profileFileName, { type: "application/json" }));

  if (payload.image?.dataUrl) {
    const { base64, mime } = parseDataUrl(payload.image.dataUrl);
    files.push(
      new File([Buffer.from(base64, "base64")], payload.image.fileName || `profile-${payload.address}.png`, {
        type: payload.image.mimeType || mime || "application/octet-stream",
      })
    );
  }

  const cid = await client.put(files, { wrapWithDirectory: true, name: `profile-${payload.address}` });
  return { cid };
}

/** ------------------ Request Handlers ------------------ **/
export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const provider = getProviderFromQueryOrEnv(url);
    const payload = (await req.json()) as ProfileInput;

    // Basic input validation
    if (!payload?.address) return jsonError("Missing address", 422);
    if (!payload?.name) return jsonError("Missing name", 422);

    // Image validation (if present)
    if (payload.image?.dataUrl) {
      const { base64, mime } = parseDataUrl(payload.image.dataUrl);
      const approxBytes = Math.floor((base64.length * 3) / 4);
      const maxBytes = 2 * 1024 * 1024; // 2MB
      if (approxBytes > maxBytes) return jsonError("Image too large (max 2MB)", 413);
      const okType = /^(image\/png|image\/jpeg|image\/jpg|image\/webp)$/i.test(payload.image.mimeType || mime || "");
      if (!okType) return jsonError("Unsupported image type. Use PNG, JPG, or WEBP.", 415);
    }

    // Version profile metadata filenames by role so uploads stay organized per marketplace segment.
    const { fileName } = await getNextProfileFileName(payload.role);

    if (provider === "lighthouse") {
      let imageCid: string | undefined;
      if (payload.image?.dataUrl) {
        imageCid = await uploadImageToLighthouse(payload.image);
      }
      const json = buildProfileJson(payload, imageCid);
      const cid = await uploadJsonToLighthouse(json, fileName);
      // Returning fileName keeps Lighthouse and Web3.Storage consumers aligned.
      return NextResponse.json({ cid, fileName, provider: "lighthouse" });
    }

    // provider === "web3"
    const { cid } = await uploadToWeb3Storage(payload, fileName);
    return NextResponse.json({ cid, fileName, provider: "web3" });
  } catch (err: any) {
    return jsonError(err?.message || "Unexpected error", 500);
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const provider = getProviderFromQueryOrEnv(url);
    const cid = url.searchParams.get("cid");
    const address = url.searchParams.get("address");

    if (!cid && !address) return jsonError("Provide ?cid=... or ?address=...", 422);

    // Gateways and base candidates
    const gateways = provider === "lighthouse" ? LIGHTHOUSE_GATEWAYS : W3S_GATEWAYS;
    const baseCandidates = gateways.map((g) => cid ? `${g}/${cid}` : `${g}`);

    // Try to fetch profile JSON
    const nameCandidates: string[] = [];
    if (cid && address) nameCandidates.push(`profile-${address}.json`);
    if (address) nameCandidates.push(`profile-${address}.json`);
    nameCandidates.push("profile.json");

    let profile: ProfileJson | null = null;
    let jsonBaseUsed: string | null = null;

    // Try CID + fileName first; then raw CID (if it is the JSON file); then last resort: gateway guessing.
    const tryUrls: string[] = [];
    for (const base of baseCandidates) {
      for (const fn of nameCandidates) tryUrls.push(`${base}/${fn}`);
      // bare CID (in case JSON CID directly passed)
      if (cid) tryUrls.push(base);
    }

    for (const u of tryUrls) {
      try {
        const r = await fetch(u, { cache: "no-store" });
        if (r.ok) {
          const txt = await r.text();
          // quick sanity check
          if (txt.trim().startsWith("{")) {
            profile = JSON.parse(txt) as ProfileJson;
            const lastSlash = u.lastIndexOf("/");
            jsonBaseUsed = lastSlash > "https://".length ? u.slice(0, lastSlash) : u;
            break;
          }
        }
      } catch { /* ignore */ }
    }

    if (!profile) return jsonError("Profile JSON not found on gateways", 404);

    // Build image URL preference: imageCid (Lighthouse) else imageFileName (Web3.Storage dir)
    let imageUrl: string | null = null;
    if (profile.imageCid) {
      imageUrl = `${gateways[0]}/${profile.imageCid}`;
    } else if (profile.imageFileName && jsonBaseUsed) {
      imageUrl = `${jsonBaseUsed}/${profile.imageFileName}`;
    }

    return NextResponse.json({ profile, imageUrl });
  } catch (err: any) {
    return jsonError(err?.message || "Unexpected error", 500);
  }
}
