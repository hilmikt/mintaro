export const runtime = "nodejs";

import path from "node:path";
import { promises as fs } from "node:fs";

export type StorageProvider = "web3" | "lighthouse";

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

export interface DirectoryEntry {
  address: string;
  cid?: string | null;
  provider?: StorageProvider | null;
  profile: MintaroProfile;
}

async function loadLocalDirectory(): Promise<DirectoryEntry[]> {
  const file = path.join(process.cwd(), "frontend", "data", "directory.json");
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as DirectoryEntry[];
  } catch {
    // fallback to app-relative path if running from /frontend
    const alt = path.join(process.cwd(), "data", "directory.json");
    const raw = await fs.readFile(alt, "utf8");
    return JSON.parse(raw) as DirectoryEntry[];
  }
}

export async function GET() {
  try {
    const remote = process.env.PROFILE_DIRECTORY_URL;
    if (remote) {
      try {
        const res = await fetch(remote, { cache: "no-store" });
        if (res.ok) {
          const json = (await res.json()) as DirectoryEntry[];
          return Response.json({ entries: json });
        }
      } catch {}
    }
    const entries = await loadLocalDirectory();
    return Response.json({ entries });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load directory";
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}
