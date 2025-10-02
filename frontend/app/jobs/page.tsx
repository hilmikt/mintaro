import Navbar from "../../components/Navbar";
import { fetchJobs, fetchRatings } from "../../lib/graphClient";
import { formatEther } from "viem";

function shorten(address: string) {
  if (!address) return "-";
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function formatAmount(amount: string) {
  try {
    return `${Number(formatEther(BigInt(amount))).toLocaleString(undefined, {
      maximumFractionDigits: 4,
    })} FIL`;
  } catch (error) {
    return amount;
  }
}

type FreelancerSummary = {
  address: string;
  average: number;
  count: number;
  latestComment?: string;
  lastFrom?: string;
};

function buildLeaderboard(ratings: Awaited<ReturnType<typeof fetchRatings>>): FreelancerSummary[] {
  const map = new Map<string, FreelancerSummary>();
  for (const rating of ratings) {
    const existing = map.get(rating.to) ?? {
      address: rating.to,
      average: 0,
      count: 0,
      latestComment: rating.comment || undefined,
      lastFrom: rating.from,
    };
    existing.count += 1;
    existing.average += rating.score;
    if (!existing.latestComment && rating.comment) {
      existing.latestComment = rating.comment;
      existing.lastFrom = rating.from;
    }
    map.set(rating.to, existing);
  }

  return Array.from(map.values())
    .map((entry) => ({
      ...entry,
      average: entry.count ? entry.average / entry.count : 0,
    }))
    .sort((a, b) => {
      if (b.average === a.average) {
        return b.count - a.count;
      }
      return b.average - a.average;
    });
}

export const metadata = {
  title: "Find a Job • Mintaro",
};

export default async function JobsPage() {
  const [jobs, ratings] = await Promise.all([fetchJobs(60), fetchRatings(100)]);
  const leaderboard = buildLeaderboard(ratings).slice(0, 10);
  const recentRatings = ratings.slice(0, 10);
  const recentJobs = jobs.filter((job) => job.status === "Released").slice(0, 6);

  return (
    <div className="min-h-dvh bg-neutral-950 text-neutral-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-12 space-y-12">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-widest text-emerald-400">Freelancer discovery</p>
          <h1 className="text-3xl font-semibold md:text-4xl">Find trusted freelancers with on-chain reputation</h1>
          <p className="max-w-2xl text-sm text-neutral-400">
            We source performer stats from the Mintaro Reputation contract via The Graph. Browse the top rated
            addresses and read the latest reviews before you fund your next milestone.
          </p>
        </header>

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-100">Top rated freelancers</h2>
            <p className="text-sm text-neutral-400">
              Average scores are computed from all live ratings. Addresses are sorted by rating then review count.
            </p>
          </div>
          {leaderboard.length === 0 ? (
            <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 px-4 py-6 text-sm text-neutral-400">
              No ratings yet. Be the first to review a collaborator after funding an escrow.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {leaderboard.map((entry) => (
                <article
                  key={entry.address}
                  className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 shadow-lg shadow-black/10"
                >
                  <header className="flex items-center justify-between text-sm text-neutral-400">
                    <span className="font-semibold text-neutral-200">{shorten(entry.address)}</span>
                    <span className="text-xs text-emerald-300">
                      {entry.average.toFixed(2)} / 5 · {entry.count} review{entry.count === 1 ? "" : "s"}
                    </span>
                  </header>
                  {entry.latestComment ? (
                    <p className="mt-3 line-clamp-3 text-sm text-neutral-300">“{entry.latestComment}”</p>
                  ) : null}
                  {entry.lastFrom ? (
                    <p className="mt-2 text-xs text-neutral-500">Reviewed by {shorten(entry.lastFrom)}</p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-100">Recent reviews</h2>
            <p className="text-sm text-neutral-400">Straight from the chain — the latest reputation updates.</p>
          </div>
          {recentRatings.length === 0 ? (
            <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 px-4 py-6 text-sm text-neutral-400">
              No ratings yet.
            </div>
          ) : (
            <div className="space-y-3">
              {recentRatings.map((rating) => (
                <article
                  key={rating.id}
                  className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 text-sm text-neutral-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
                    <span>From {shorten(rating.from)}</span>
                    <span>To {shorten(rating.to)}</span>
                    <span className="rounded-full border border-neutral-700 px-2 py-0.5 text-emerald-300">
                      Score {rating.score}/5
                    </span>
                  </div>
                  {rating.comment ? <p className="mt-2 text-neutral-200">“{rating.comment}”</p> : null}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-100">Latest delivered jobs</h2>
            <p className="text-sm text-neutral-400">
              Completed escrows help you understand the type of work happening across Mintaro.
            </p>
          </div>
          {recentJobs.length === 0 ? (
            <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 px-4 py-6 text-sm text-neutral-400">
              No completed jobs yet.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {recentJobs.map((job) => (
                <article
                  key={job.id}
                  className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 shadow-lg shadow-black/10"
                >
                  <header className="flex items-center justify-between text-sm text-neutral-400">
                    <span className="font-semibold text-neutral-200">Job #{job.id}</span>
                    <span className="rounded-full border border-neutral-700 px-3 py-1 text-xs font-medium uppercase tracking-wide text-emerald-300">
                      {job.status}
                    </span>
                  </header>
                  <dl className="mt-4 space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-neutral-400">Client</dt>
                      <dd className="text-neutral-200">{shorten(job.client)}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-neutral-400">Freelancer</dt>
                      <dd className="text-neutral-200">{shorten(job.freelancer)}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-neutral-400">Paid</dt>
                      <dd className="text-emerald-300">{formatAmount(job.amount)}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
