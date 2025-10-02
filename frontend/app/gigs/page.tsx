import Navbar from "../../components/Navbar";
import { fetchJobs } from "../../lib/graphClient";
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

function JobsSection({
  title,
  description,
  items,
}: {
  title: string;
  description: string;
  items: Awaited<ReturnType<typeof fetchJobs>>;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold text-neutral-100">{title}</h2>
        <p className="text-sm text-neutral-400">{description}</p>
      </div>
      {items.length === 0 ? (
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 px-4 py-6 text-sm text-neutral-400">
          Nothing to show yet. Check back soon as new deals get funded.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((job) => (
            <article
              key={job.id}
              className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 shadow-lg shadow-black/10 transition hover:border-emerald-500/50"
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
                  <dt className="text-neutral-400">Escrowed</dt>
                  <dd className="text-emerald-300">{formatAmount(job.amount)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export const metadata = {
  title: "Find Gigs • Mintaro",
};

export default async function GigsPage() {
  const jobs = await fetchJobs(60);
  const open = jobs.filter((job) => job.status === "Funded");
  const completed = jobs.filter((job) => job.status === "Released");
  const refunded = jobs.filter((job) => job.status === "Refunded");

  return (
    <div className="min-h-dvh bg-neutral-950 text-neutral-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-12 space-y-12">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-widest text-emerald-400">
            Work marketplace
          </p>
          <h1 className="text-3xl font-semibold md:text-4xl">
            Find funded gigs backed by on-chain escrow
          </h1>
          <p className="max-w-2xl text-sm text-neutral-400">
            These listings are sourced in real time from the Mintaro Escrow contract via our The Graph subgraph.
            Connect your wallet to take action on-chain once you match with a client.
          </p>
        </header>

        <JobsSection
          title="Open milestones"
          description="Escrows that are currently funded and waiting to be completed."
          items={open}
        />

        <JobsSection
          title="Recently released"
          description="Completed deliveries where funds were released to freelancers."
          items={completed.slice(0, 6)}
        />

        <JobsSection
          title="Refunded escrows"
          description="Jobs that were refunded back to clients after a dispute or cancellation."
          items={refunded.slice(0, 6)}
        />
      </main>
    </div>
  );
}
