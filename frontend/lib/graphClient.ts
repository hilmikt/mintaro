const SUBGRAPH_URL =
  process.env.NEXT_PUBLIC_SUBGRAPH_URL ?? process.env.SUBGRAPH_URL ?? "";

// Optional auth for protected subgraphs. Supports either a full Authorization
// header value (e.g. "Bearer <token>") or separate bearer/api-key values.
const SUBGRAPH_AUTHORIZATION =
  process.env.NEXT_PUBLIC_SUBGRAPH_AUTHORIZATION ??
  process.env.SUBGRAPH_AUTHORIZATION;
const SUBGRAPH_BEARER_TOKEN =
  process.env.NEXT_PUBLIC_SUBGRAPH_BEARER_TOKEN ??
  process.env.SUBGRAPH_BEARER_TOKEN;
const SUBGRAPH_API_KEY =
  process.env.NEXT_PUBLIC_SUBGRAPH_API_KEY ??
  process.env.SUBGRAPH_API_KEY ??
  process.env.THE_GRAPH_API_KEY;

async function graphRequest<T>(query: string, variables?: Record<string, any>) {
  if (!SUBGRAPH_URL) {
    throw new Error(
      "Missing subgraph URL. Set NEXT_PUBLIC_SUBGRAPH_URL (and optionally SUBGRAPH_URL) in your environment."
    );
  }

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (SUBGRAPH_AUTHORIZATION) {
    headers["Authorization"] = SUBGRAPH_AUTHORIZATION;
  } else if (SUBGRAPH_BEARER_TOKEN) {
    headers["Authorization"] = `Bearer ${SUBGRAPH_BEARER_TOKEN}`;
  }
  if (SUBGRAPH_API_KEY) {
    // The Graph Studio supports x-api-key for query keys
    headers["x-api-key"] = SUBGRAPH_API_KEY;
    // Many gateways also accept Authorization: Bearer <key>
    if (!headers["Authorization"]) {
      headers["Authorization"] = `Bearer ${SUBGRAPH_API_KEY}`;
    }
  }

  const response = await fetch(SUBGRAPH_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
    // Ensure fresh data when users land on the page
    next: { revalidate: 30 },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Subgraph request failed: ${response.status} ${text}`);
  }

  const json = (await response.json()) as { data?: T; errors?: unknown };
  if (json.errors) {
    throw new Error(`Subgraph returned errors: ${JSON.stringify(json.errors)}`);
  }

  if (!json.data) {
    throw new Error("Subgraph response missing data field");
  }

  return json.data;
}

export type GraphJob = {
  id: string;
  client: string;
  freelancer: string;
  amount: string;
  status: string;
};

export type GraphRating = {
  id: string;
  from: string;
  to: string;
  score: number;
  comment: string;
  txHash: string;
};

const JOBS_QUERY = /* GraphQL */ `
  query Jobs($first: Int!, $skip: Int!) {
    jobs(first: $first, skip: $skip, orderBy: id, orderDirection: desc) {
      id
      client
      freelancer
      amount
      status
    }
  }
`;

const RATINGS_QUERY = /* GraphQL */ `
  query Ratings($first: Int!, $skip: Int!) {
    ratings(first: $first, skip: $skip, orderBy: id, orderDirection: desc) {
      id
      from
      to
      score
      comment
      txHash
    }
  }
`;

export async function fetchJobs(first = 50, skip = 0): Promise<GraphJob[]> {
  const data = await graphRequest<{ jobs: GraphJob[] }>(JOBS_QUERY, {
    first,
    skip,
  });
  return data.jobs ?? [];
}

export async function fetchRatings(first = 100, skip = 0): Promise<GraphRating[]> {
  const data = await graphRequest<{ ratings: GraphRating[] }>(RATINGS_QUERY, {
    first,
    skip,
  });
  return data.ratings ?? [];
}
