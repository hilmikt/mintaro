"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import ConnectWallet from "../components/ConnectWallet";
import Navbar from "../components/Navbar";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.03 * i, duration: 0.35, ease: "easeOut" },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.96 },
  show: (i = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: 0.04 * i, duration: 0.33, ease: "easeOut" },
  }),
};

export default function Page() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-neutral-950 text-neutral-100">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute bottom-[-16rem] right-[-8rem] h-[28rem] w-[28rem] rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:22px_22px] animate-[gridmove_18s_linear_infinite]" />
        <style>{`
          @keyframes gridmove { from { background-position: 0px 0px; } to { background-position: 44px 22px; } }
        `}</style>
      </div>

      <Navbar />
      <Hero />
      <ExploreCategories />
      <HowItWorks />
      <WhyMintaro />
      <CallToAction />
      <Footer />
    </main>
  );
}

function Hero() {
  return (
    <section id="hero" className="relative isolate mx-auto flex max-w-7xl flex-col gap-16 px-4 pb-24 pt-28 lg:flex-row lg:items-center">
      <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.6 }} className="flex-1">
        <motion.p variants={fadeUp as any} className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-400">
          Web3 talent, without the trust gaps
        </motion.p>
        <motion.h1
          variants={fadeUp as any}
          custom={1}
          className="mt-6 text-balance text-4xl font-bold leading-tight text-neutral-50 sm:text-5xl"
        >
          The trustless freelance network for the new internet
        </motion.h1>
        <motion.p variants={fadeUp as any} custom={2} className="mt-6 max-w-xl text-lg text-neutral-300">
          Start your journey with us and meet talent that ships fast, delivers on-chain, and releases escrow the moment milestones land.
        </motion.p>
        <motion.div variants={fadeUp as any} custom={3} className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/jobs"
            className="btn-primary inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          >
            Find Work
          </Link>
          <Link
            href="/gigs"
            className="rounded-xl border border-neutral-700 px-6 py-3 text-sm font-semibold text-neutral-100 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] hover:border-emerald-500/60 hover:text-neutral-50"
          >
            Find Talent
          </Link>
        </motion.div>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.4 }}
        variants={scaleIn as any}
        className="flex-1"
      >
        <div className="relative overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900/50 p-8 shadow-2xl">
          <div className="mb-6 flex items-center justify-between text-xs text-neutral-400">
            <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />Escrow live</span>
            <span>Tx • 0x8d…21f</span>
          </div>
          <div className="grid gap-4 text-sm text-neutral-300">
            <div className="flex items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
              <div>
                <div className="text-xs uppercase tracking-wide text-neutral-500">Client</div>
                <div className="font-semibold text-neutral-100">0xA7f...89B</div>
              </div>
              <div className="text-right">
                <div className="text-xs uppercase tracking-wide text-neutral-500">Freelancer</div>
                <div className="font-semibold text-neutral-100">0xF1c...0Ca</div>
              </div>
            </div>
            <div className="rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
              <div className="flex items-center justify-between text-xs text-neutral-500">
                <span>Milestone progress</span>
                <span>Escrow 2,000 USDC</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-800">
                <div className="progress-fill h-full w-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-cyan-400" />
              </div>
            </div>
            <div className="grid gap-3 rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
              <div className="flex items-center gap-3">
                <ShieldMiniIcon className="h-5 w-5 text-emerald-400" />
                <div>
                  <div className="text-sm font-semibold text-neutral-100">Automated escrow</div>
                  <div className="text-xs text-neutral-400">Funds only release once deliverables are pinned.</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FileMiniIcon className="h-5 w-5 text-emerald-400" />
                <div>
                  <div className="text-sm font-semibold text-neutral-100">Pinned deliverables</div>
                  <div className="text-xs text-neutral-400">IPFS proofs and dispute trails baked in.</div>
                </div>
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute -right-16 bottom-12 h-48 w-48 rounded-full bg-emerald-500/20 blur-3xl" />
        </div>
      </motion.div>
    </section>
  );
}

function ExploreCategories() {
  const categories = [
    {
      name: "Programming",
      blurb: "Ship performant smart contracts, SDKs, and full-stack apps.",
      Icon: CodeIcon,
    },
    {
      name: "Design",
      blurb: "Craft product UI systems, brand stories, and motion graphics.",
      Icon: DesignIcon,
    },
    {
      name: "Copywriting",
      blurb: "Launch campaigns, docs, and community updates that convert.",
      Icon: PenIcon,
    },
    {
      name: "Growth & Marketing",
      blurb: "Activate audiences with lifecycle plays and on-chain analytics.",
      Icon: MegaphoneIcon,
    },
    {
      name: "Product Strategy",
      blurb: "Define discovery sprints, roadmaps, and shipping scorecards.",
      Icon: CompassIcon,
    },
    {
      name: "Design Ops",
      blurb: "Scale design-to-dev handoffs and token pipelines without friction.",
      Icon: UsersIcon,
    },
    {
      name: "Data & Insights",
      blurb: "Model retention, revenue, and DAO metrics from raw events.",
      Icon: ChartIcon,
    },
    {
      name: "Support & Success",
      blurb: "Keep communities unblocked with responsive, global support.",
      Icon: SupportIcon,
    },
  ];

  return (
    <section id="categories" className="mx-auto max-w-7xl px-4 pb-24">
      <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
        <motion.h2 variants={fadeUp as any} className="text-3xl font-semibold text-neutral-50">
          Explore categories
        </motion.h2>
        <motion.p variants={fadeUp as any} custom={1} className="mt-3 max-w-2xl text-neutral-300">
          Mix and match specialities to assemble dream teams. Every project includes verifiable work logs and milestone tracking out of the box.
        </motion.p>
      </motion.div>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category, idx) => (
          <motion.div
            key={category.name}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={scaleIn as any}
            custom={idx}
            className="flex h-full flex-col gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/40 p-5 transition hover:border-emerald-500/60 hover:bg-neutral-900/80"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
              <category.Icon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-neutral-100">{category.name}</h3>
              <p className="mt-2 text-sm text-neutral-300">{category.blurb}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      title: "Post your mission",
      detail: "Define scope, deliverables, and milestones. Lock USDC or preferred stablecoin into Mintaro escrow.",
      Icon: FlowIcon,
    },
    {
      title: "Match with talent",
      detail: "Signal requirements, review portfolios minted on IPFS, and co-sign the deal terms on-chain.",
      Icon: UsersIcon,
    },
    {
      title: "Deliver and verify",
      detail: "Freelancers upload work proofs. Automated checks pin content and notify reviewers instantly.",
      Icon: EscrowIcon,
    },
    {
      title: "Release or dispute",
      detail: "Milestones auto-release when both parties sign-off. Disputes trigger neutral arbitrators with full audit trails.",
      Icon: LightningLinesIcon,
    },
  ];

  return (
    <section id="how" className="mx-auto max-w-7xl px-4 pb-24">
      <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
        <motion.h2 variants={fadeUp as any} className="text-3xl font-semibold text-neutral-50">
          How it works
        </motion.h2>
        <motion.p variants={fadeUp as any} custom={1} className="mt-3 max-w-2xl text-neutral-300">
          We packaged transparent escrow, verifiable files, and milestone automation into one fluid workflow.
        </motion.p>
      </motion.div>
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {steps.map((step, idx) => (
          <motion.div
            key={step.title}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp as any}
            custom={idx}
            className="relative overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                <step.Icon className="h-6 w-6" />
              </div>
              <div>
                <div className="text-sm font-semibold uppercase tracking-wide text-neutral-400">Step {idx + 1}</div>
                <h3 className="mt-2 text-lg font-semibold text-neutral-100">{step.title}</h3>
                <p className="mt-2 text-sm text-neutral-300">{step.detail}</p>
              </div>
            </div>
            <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-emerald-500/10 blur-2xl" />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function WhyMintaro() {
  const reasons = [
    {
      title: "Escrow-first safety",
      copy: "Funds stay locked until work is delivered. Auto-release keeps cash flow predictable for both sides.",
      Icon: ShieldRibbonIcon,
    },
    {
      title: "On-chain reputation",
      copy: "Profiles anchor to verifiable Filecoin CIDs, building provable proof-of-work across every engagement.",
      Icon: GlobeIcon,
    },
    {
      title: "Workflow automation",
      copy: "Mintaro orchestrates reviews, reminders, and payouts so teams can focus on creating, not chasing paperwork.",
      Icon: CogIcon,
    },
    {
      title: "Network-grade security",
      copy: "Every deal inherits cryptographic audit logs, dispute tooling, and encryption baked into the protocol.",
      Icon: LockIcon,
    },
    {
      title: "Composable stack",
      copy: "Integrate with your DAO, analytics stack, or storage provider through open APIs and subgraphs.",
      Icon: StackIcon,
    },
    {
      title: "Global payouts",
      copy: "Serve contributors in 190+ countries with instant stablecoin payouts and automatic tax-friendly exports.",
      Icon: BridgeIcon,
    },
  ];

  return (
    <section id="why" className="mx-auto max-w-7xl px-4 pb-24">
      <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
        <motion.h2 variants={fadeUp as any} className="text-3xl font-semibold text-neutral-50">
          Why Mintaro
        </motion.h2>
        <motion.p variants={fadeUp as any} custom={1} className="mt-3 max-w-2xl text-neutral-300">
          We designed Mintaro to feel like a modern product studio from the future: faster, fairer, and fully transparent.
        </motion.p>
      </motion.div>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {reasons.map((reason, idx) => (
          <motion.div
            key={reason.title}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={scaleIn as any}
            custom={idx}
            className="flex h-full flex-col gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
              <reason.Icon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-neutral-100">{reason.title}</h3>
              <p className="mt-2 text-sm text-neutral-300">{reason.copy}</p>
            </div>
            <div className="mt-auto flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <CheckIcon className="h-4 w-4" />
              Decentralized & trusted
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function CallToAction() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24">
      <div className="cta-surface relative overflow-hidden rounded-3xl border px-8 py-12 text-center shadow-[0_0_80px_rgba(16,185,129,0.15)]">
        <motion.h3 initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="cta-heading text-2xl font-semibold">
          Discover talent, deliver work, and build trust across borders
        </motion.h3>
        <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.5 }} className="cta-copy mx-auto mt-4 max-w-2xl text-base">
          Login or register with your wallet in seconds. Mintaro guides both clients and talent from negotiation to payout in one streamlined flow.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.5 }} className="mt-8 flex justify-center">
          <ConnectWallet showProfileButton={false} connectLabel="Login/Register" showConnectedState={false} />
        </motion.div>
        <div className="pointer-events-none absolute -left-12 -top-16 h-48 w-48 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-12 bottom-0 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-neutral-900 bg-neutral-950/80">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 text-sm text-neutral-400 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-neutral-200">
            <LogoMark className="h-6 w-6" />
            <span className="text-base font-semibold">Mintaro</span>
          </div>
          <p className="mt-2 max-w-sm text-xs text-neutral-500">
            Built for the builders. Mintaro is the trust layer for modern freelance teams.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <a href="https://x.com/mintaro" target="_blank" rel="noreferrer" className="transition hover:text-neutral-200">X</a>
          <a href="https://mirror.xyz" target="_blank" rel="noreferrer" className="transition hover:text-neutral-200">Mirror</a>
          <a href="https://lens.xyz" target="_blank" rel="noreferrer" className="transition hover:text-neutral-200">Lens</a>
          <a href="https://discord.gg" target="_blank" rel="noreferrer" className="transition hover:text-neutral-200">Discord</a>
          <a href="mailto:hey@mintaro.xyz" className="transition hover:text-neutral-200">Email</a>
        </div>
        <div className="text-xs text-neutral-500">
          Copyright {new Date().getFullYear()} Mintaro. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

// Icon set
function LogoMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="mint" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#mint)" opacity="0.2" />
      <path d="M9 20.5V11.5a2 2 0 0 1 2-2h2.2a2 2 0 0 1 1.6.8l1.6 2.1a2 2 0 0 0 1.6.8H23a2 2 0 0 1 2 2v5.3a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2Z" fill="url(#mint)" />
    </svg>
  );
}

function CodeIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m8 9-4 3 4 3" />
      <path d="m16 9 4 3-4 3" />
      <path d="m12 5-2 14" />
    </svg>
  );
}

function DesignIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h16v4H4z" />
      <path d="M4 10h10v10H4z" />
      <path d="M16 14h4v6h-4z" />
    </svg>
  );
}

function PenIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 19l-7 2 2-7 9.5-9.5a2.1 2.1 0 0 1 3 3Z" />
      <path d="M14.5 7.5 19 12" />
    </svg>
  );
}

function MegaphoneIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 11v2a3 3 0 0 0 3 3h1l2 4h2l-1-4h2l7-4V9l-7-4H6a3 3 0 0 0-3 3" />
    </svg>
  );
}

function CompassIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6-2-2 6-6 2z" />
    </svg>
  );
}

function UsersIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}

function ChartIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 19V5" />
      <path d="M10 19v-6" />
      <path d="M16 19v-9" />
      <path d="M22 19V7" />
    </svg>
  );
}

function SupportIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M8 15a4 4 0 1 1 8 0" />
      <path d="M12 8v.01" />
    </svg>
  );
}

function FlowIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="6" cy="6" r="3" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M9 6h6" />
      <path d="M6 9v6" />
      <path d="M9 18h8" />
    </svg>
  );
}

function EscrowIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="7" width="18" height="10" rx="2" />
      <path d="M7 7V5a5 5 0 0 1 10 0v2" />
    </svg>
  );
}

function LightningLinesIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
      <path d="M3 6h6" />
      <path d="M15 18h6" />
    </svg>
  );
}

function ShieldRibbonIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3 5 6v5c0 5 3.5 8 7 9 3.5-1 7-4 7-9V6l-7-3Z" />
      <path d="M12 10v6" />
      <path d="m10 14 2-2 2 2" />
    </svg>
  );
}

function GlobeIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a15 15 0 0 1 4 9 15 15 0 0 1-4 9 15 15 0 0 1-4-9 15 15 0 0 1 4-9Z" />
    </svg>
  );
}

function CogIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.82 2 2 0 0 1-2.82 0l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1 .6 1.65 1.65 0 0 0-.33 1.82l.02.06a2 2 0 0 1-1.9 2.12h-.24a2 2 0 0 1-1.9-2.12l.02-.06A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.82 0 2 2 0 0 1 0-2.82l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-.6-1 1.65 1.65 0 0 0-1.82-.33l-.06.02a2 2 0 0 1-2.12-1.9v-.24a2 2 0 0 1 2.12-1.9l.06.02A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.82 2 2 0 0 1 2.82 0l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-.6 1.65 1.65 0 0 0 .33-1.82l-.02-.06A2 2 0 0 1 12.21.02h.24a2 2 0 0 1 1.9 2.12l-.02.06A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.82 0 2 2 0 0 1 0 2.82l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 .6 1 1.65 1.65 0 0 0 1.82.33l.06-.02a2 2 0 0 1 2.12 1.9v.24a2 2 0 0 1-2.12 1.9l-.06-.02a1.65 1.65 0 0 0-1.82.33 1.65 1.65 0 0 0-.6 1Z" />
    </svg>
  );
}

function LockIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="10" width="18" height="11" rx="2" />
      <path d="M7 10V7a5 5 0 1 1 10 0v3" />
    </svg>
  );
}

function StackIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m12 3 9 4.5-9 4.5-9-4.5Z" />
      <path d="m21 12-9 4.5-9-4.5" />
      <path d="m21 16.5-9 4.5-9-4.5" />
    </svg>
  );
}

function BridgeIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 19V9a9 9 0 0 1 18 0v10" />
      <path d="M3 15h18" />
      <path d="M7 19v-4" />
      <path d="M17 19v-4" />
    </svg>
  );
}

function ShieldMiniIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3 5 6v5c0 5 3.5 8 7 9 3.5-1 7-4 7-9V6l-7-3Z" />
    </svg>
  );
}

function FileMiniIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}






