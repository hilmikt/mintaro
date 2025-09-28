"use client";
import Link from "next/link";
import ConnectWallet from "./ConnectWallet";
import { useTheme } from "../app/AppProviders";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <nav className="sticky top-0 z-40 border-b border-neutral-900/70 bg-neutral-950/80 backdrop-blur transition-colors duration-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-neutral-100 transition-colors duration-300">
          Mintaro
        </Link>
        <div className="hidden items-center gap-6 text-sm text-neutral-300 md:flex">
          <Link
            href="/jobs"
            className="transition hover:text-neutral-100"
          >
            Find a job
          </Link>
          <Link
            href="/gigs"
            className="transition hover:text-neutral-100"
          >
            Find gigs
          </Link>
          <a
            href="/profile"
            className="transition hover:text-neutral-100"
          >
            Profile
          </a>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-800 bg-neutral-900 text-sm font-medium text-neutral-200 transition hover:border-neutral-600 hover:text-neutral-100"
            aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
            title={isLight ? "Switch to dark mode" : "Switch to light mode"}
          >
            {isLight ? "🌞" : "🌙"}
          </button>
          <ConnectWallet />
        </div>
      </div>
    </nav>
  );
}
