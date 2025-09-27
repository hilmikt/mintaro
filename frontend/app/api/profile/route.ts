export const runtime = "nodejs";

import { Buffer } from "node:buffer";
import type { Web3Storage as Web3StorageType, File as W3FileType } from "web3.storage";

type Role = "client" | "freelancer";
type Provider = "web3" | "lighthouse";

interface ProfileInput {
  address: string;
  role: Role;
  name: string;
  bio: string;
  skills: string[];
  requirements: string[];
  website?: string;
  image?: {
    dataUrl: string; // data URL like "data:image/png;base64,...."
    fileName: string;
    mimeType: string;
  };
}

const MISSING_WEB3_TOKEN =
  "WEB3_STORAGE_TOKEN environment variable is required to save profiles to Web3.Storage.";
const MISSING_LIGHTHOUSE_KEY =
  "LIGHTHOUSE_API_KEY environment variable is required to save profiles to Lighthouse.";
const MISSING_ANY_PROVIDER =
  "Configure storage: set either WEB3_STORAGE_TOKEN (web3.storage) or LIGHTHOUSE_API_KEY (Lighthouse).";

function ensureWeb3Token() {
  const token = process.env.WEB3_STORAGE_TOKEN;
  if (!token) throw new Error(MISSING_WEB3_TOKEN);
  return token;
}

function ensureLighthouseKey() {
  const key = process.env.LIGHTHOUSE_API_KEY;
  if (!key) throw new Error(MISSING_LIGHTHOUSE_KEY);
  return key;
}

function buildProfileJson(input: ProfileInput) {
  const payload = {
    address: input.address,
    name: input.name,
    bio: input.bio,
    role: input.role,
    skills: input.skills,
    requirements: input.requirements,
    website: input.website,
    imageFileName: input.image?.fileName ?? null,
    updatedAt: new Date().toISOString(),
  };
  return JSON.stringify(payload, null, 2);
}

async function getWeb3Storage() {
  const { Web3Storage, File } = await import("web3.storage");
  return { Web3Storage, File } as {
    Web3Storage: typeof Web3StorageType;
    File: typeof W3FileType;
  };
}

async function buildProfileW3File(input: ProfileInput): Promise<W3FileType> {
  const { File } = await getWeb3Storage();
  const json = buildProfileJson(input);
  return new File([json], `profile-${input.address}.json`, {
    type: "application/json",
  });
}

async function buildImageW3File(
  image: NonNullable<ProfileInput["image"]>,
  address: string
): Promise<W3FileType> {
  const { File } = await getWeb3Storage();
  const base64 = image.dataUrl.split(",")[1] || "";
  const buffer = Buffer.from(base64, "base64");
  return new File([buffer], image.fileName || `profile-${address}.png`, {
    type: image.mimeType || "image/png",
  });
}

async function uploadToWeb3Storage(payload: ProfileInput) {
  const token = ensureWeb3Token();
  const { Web3Storage } = await getWeb3Storage();

  const profileFile = await buildProfileW3File(payload);
  const files: W3FileType[] = [profileFile];
  if (payload.image?.dataUrl) {
    files.push(await buildImageW3File(payload.image, payload.address));
  }

  const client = new Web3Storage({ token });
  const cid = await client.put(files, {
    wrapWithDirectory: true,
    name: `mintaro-profile-${payload.address}`,
  });

  return { cid };
}

async function uploadToLighthouse(payload: ProfileInput) {
  const apiKey = ensureLighthouseKey();
  const json = buildProfileJson(payload);

  // Use Node 18+ built-in FormData and Blob (from undici)
  const form = new FormData();
  // Match the Web3 layout's file naming for consistency:
  const fileName = `profile-${payload.address}.json`;
  form.append("file", new Blob([json], { type: "application/json" }), fileName);

  const res = await fetch("https://upload.lighthouse.storage/api/v0/add", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Lighthouse upload failed: ${text}`);
  }

  // { data: { Name, Hash: <CID>, Size } }
  const out = (await res.json()) as
    | { data?: { Name?: string; Hash?: string; Size?: string } }
    | { Name?: string; Hash?: string; Size?: string };

  const hash =
    ("data" in out ? out.data?.Hash : undefined) ??
    ("Hash" in out ? out.Hash : undefined);

  if (!hash) {
    throw new Error("Lighthouse upload did not return a CID");
  }

  return { cid: hash };
}

function providerFromUrl(request: Request): Provider {
  const { searchParams } = new URL(request.url);
  const p = (searchParams.get("provider") || "web3").toLowerCase();
  return p === "lighthouse" ? "lighthouse" : "web3";
}

export async function POST(request: Request) {
  try {
    let provider = providerFromUrl(request);
    const payload = (await request.json()) as ProfileInput;

    if (!payload?.address) {
      return new Response("Wallet address is required", { status: 400 });
    }

    // If provider wasn't explicitly chosen and web3.storage token is missing,
    // but a Lighthouse key exists, fall back automatically to Lighthouse.
    if (provider === "web3" && !process.env.WEB3_STORAGE_TOKEN) {
      if (process.env.LIGHTHOUSE_API_KEY) {
        provider = "lighthouse";
      }
    }

    let cid: string | undefined;
    if (provider === "lighthouse") {
      ({ cid } = await uploadToLighthouse(payload));
    } else if (provider === "web3") {
      ({ cid } = await uploadToWeb3Storage(payload));
    }

    if (!cid) {
      throw new Error(MISSING_ANY_PROVIDER);
    }

    return Response.json({ cid, provider });
  } catch (error) {
    console.error("Failed to store profile", error);
    const message =
      error instanceof Error ? error.message : "Unable to store profile";
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const provider = providerFromUrl(request);

  const cid = searchParams.get("cid");
  const address = searchParams.get("address");
  const filenameParam = searchParams.get("filename"); // optional override for lighthouse

  if (!cid) {
    return new Response("cid query param is required", { status: 400 });
  }

  try {
    if (provider === "web3") {
      if (!address) {
        return new Response("address query param is required for web3", {
          status: 400,
        });
      }

      const profileUrl = `https://w3s.link/ipfs/${cid}/profile-${address}.json`;
      const response = await fetch(profileUrl, { cache: "no-store" });

      if (!response.ok) {
        return new Response("Profile not found", { status: 404 });
      }

      const profile = await response.json();
      const imageUrl = profile.imageFileName
        ? `https://w3s.link/ipfs/${cid}/${profile.imageFileName}`
        : null;

      return Response.json({ profile, cid, imageUrl, provider: "web3" });
    } else {
      // lighthouse
      // Default to the same naming convention. Allow override via ?filename=
      const filename =
        filenameParam || (address ? `profile-${address}.json` : "profile.json");

      // Lighthouse gateway
      const gateways = [
        "https://gateway.lighthouse.storage/ipfs",
        "https://cloudflare-ipfs.com/ipfs",
        "https://ipfs.io/ipfs",
      ];

      const baseCandidates = gateways.map((host) => `${host}/${cid}`);
      const candidateUrls = filename
        ? baseCandidates.flatMap((base) => [`${base}/${filename}`, base])
        : baseCandidates;

      let profileResponse: Response | null = null;
      for (const url of candidateUrls) {
        const res = await fetch(url, { cache: "no-store" });
        if (res.ok) {
          profileResponse = res;
          break;
        }
      }

      if (!profileResponse) {
        return new Response("Profile not found", { status: 404 });
      }

      const profile = await profileResponse.json();

      const imageUrl = profile?.imageFileName
        ? `${baseCandidates[0]}/${profile.imageFileName}`
        : null;

      return Response.json({ profile, cid, imageUrl: imageUrl ?? null, provider: "lighthouse" });
    }
  } catch (error) {
    console.error("Failed to read profile", error);
    const message =
      error instanceof Error ? error.message : "Unable to read profile";
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}
