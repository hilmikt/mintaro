import {
  fetchProfileFromCid,
  persistProfileCid,
  readStoredCid,
  type MintaroProfile,
  type ProfileFetchResponse,
  type StorageProvider,
} from "./profileClient";

const PROFILE_SUBGRAPH_QUERY = /* GraphQL */ `
  query ProfileByAddress($address: String!, $variants: [String!]!) {
    profiles(
      where: { address_in: $variants }
      first: 1
      orderBy: updatedAt
      orderDirection: desc
    ) {
      address
      cid
      provider
      name
      bio
      role
      skills
      requirements
      website
      imageFileName
      updatedAt
    }
  }
`;

type ProfileDraftImage = {
  dataUrl: string;
  fileName?: string;
  mimeType?: string;
} | null;

export type ProfileDraft = {
  name: string;
  bio: string;
  role: "client" | "freelancer";
  skills: string[];
  requirements: string[];
  website?: string;
  image?: ProfileDraftImage;
};

type ProfileReference = {
  cid: string;
  provider?: StorageProvider;
};

type DirectoryEntry = {
  address: string;
  cid?: string | null;
  provider?: StorageProvider | null;
  profile?: MintaroProfile;
};

type ProfileDirectoryResponse = {
  entries?: DirectoryEntry[];
};

type ProfileSaveResponse = {
  cid: string;
  provider?: StorageProvider;
  fileName?: string;
};

type ProfileLookupResult = ProfileFetchResponse;

function normalizeAddress(address: string): string {
  return address.toLowerCase();
}

async function fetchProfileReferenceFromSubgraph(address: string): Promise<ProfileReference | null> {
  const subgraphUrl =
    process.env.NEXT_PUBLIC_PROFILE_SUBGRAPH_URL ??
    process.env.NEXT_PUBLIC_SUBGRAPH_URL ??
    "";

  if (!subgraphUrl) {
    return null;
  }

  try {
    const lower = normalizeAddress(address);
    const response = await fetch(subgraphUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: PROFILE_SUBGRAPH_QUERY,
        variables: {
          address: lower,
          variants: [lower, address],
        },
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as {
      data?: {
        profiles?: Array<
          Partial<MintaroProfile> & {
            cid?: string | null;
            provider?: StorageProvider | null;
          }
        >;
      };
    };

    const entry = payload.data?.profiles?.[0];
    if (!entry?.cid) {
      return null;
    }

    return {
      cid: entry.cid,
      provider: entry.provider ?? undefined,
    };
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Failed to read profile from subgraph", error);
    }
    return null;
  }
}

async function fetchProfileReferenceFromDirectory(address: string): Promise<ProfileReference | null> {
  try {
    const response = await fetch("/api/directory", { cache: "no-store" });
    if (!response.ok) {
      return null;
    }
    const payload = (await response.json()) as ProfileDirectoryResponse;
    const lower = normalizeAddress(address);
    const match = payload.entries?.find(
      (entry) => normalizeAddress(entry.address) === lower && entry.cid
    );
    if (!match?.cid) {
      return null;
    }
    return { cid: match.cid, provider: match.provider ?? undefined };
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Failed to read profile directory", error);
    }
    return null;
  }
}

async function lookupProfileReference(address: string): Promise<ProfileReference | null> {
  const stored = readStoredCid(address);
  if (stored?.cid) {
    return { cid: stored.cid, provider: stored.provider };
  }

  const fromSubgraph = await fetchProfileReferenceFromSubgraph(address);
  if (fromSubgraph?.cid) {
    persistProfileCid(address, fromSubgraph.cid, fromSubgraph.provider);
    return fromSubgraph;
  }

  const fromDirectory = await fetchProfileReferenceFromDirectory(address);
  if (fromDirectory?.cid) {
    persistProfileCid(address, fromDirectory.cid, fromDirectory.provider);
    return fromDirectory;
  }

  return null;
}

export async function getProfileByAddress(address?: string | null): Promise<ProfileLookupResult | null> {
  if (!address) {
    return null;
  }

  let reference = await lookupProfileReference(address);
  if (!reference?.cid) {
    return null;
  }

  try {
    const result = await fetchProfileFromCid(address, reference.cid, reference.provider);
    persistProfileCid(address, result.cid, result.provider);
    return result;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Failed to fetch profile from CID; retrying directory fallback", error);
    }

    // Retry by skipping local cache in case it is stale.
    reference = await fetchProfileReferenceFromDirectory(address);
    if (!reference?.cid) {
      return null;
    }
    try {
      const result = await fetchProfileFromCid(address, reference.cid, reference.provider);
      persistProfileCid(address, result.cid, result.provider);
      return result;
    } catch (errorAgain) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("Unable to fetch profile after directory fallback", errorAgain);
      }
      return null;
    }
  }
}

export async function saveProfileForAddress(
  address: string,
  profileData: ProfileDraft
): Promise<{ profile: MintaroProfile; cid: string; provider?: StorageProvider }> {
  const payload = {
    address,
    role: profileData.role,
    name: profileData.name,
    bio: profileData.bio,
    skills: profileData.skills,
    requirements: profileData.requirements,
    website: profileData.website ?? "",
    image: profileData.image ?? null,
  };

  const response = await fetch("/api/profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = "Failed to store profile";
    try {
      const json = await response.json();
      if (typeof json?.error === "string") {
        message = json.error;
      }
    } catch {
      const text = await response.text();
      if (text) {
        message = text;
      }
    }
    throw new Error(message);
  }

  const { cid, provider } = (await response.json()) as ProfileSaveResponse;
  persistProfileCid(address, cid, provider);

  const now = new Date().toISOString();
  const savedProfile: MintaroProfile = {
    address,
    name: profileData.name,
    bio: profileData.bio,
    role: profileData.role,
    skills: profileData.skills,
    requirements: profileData.requirements,
    website: profileData.website ? profileData.website : undefined,
    imageFileName: profileData.image?.fileName ?? null,
    updatedAt: now,
  };

  return { profile: savedProfile, cid, provider };
}

