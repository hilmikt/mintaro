"use client";
import Link from "next/link";
import { useAccount, useDisconnect } from "wagmi";
import { useWeb3Modal } from "@web3modal/wagmi/react";
import { useWeb3ModalReady } from "../app/AppProviders";

type ConnectWalletProps = {
  showProfileButton?: boolean;
  connectLabel?: string;
  connectVariant?: "solid" | "outline";
  showConnectedState?: boolean;
};

function WalletControls({
  showProfileButton,
  connectLabel = "Connect",
  connectVariant = "solid",
  showConnectedState = true,
}: ConnectWalletProps) {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { open } = useWeb3Modal();

  const baseButton = "inline-flex items-center justify-center rounded-xl px-5 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400";
  const variantClasses =
    connectVariant === "outline"
      ? "border border-emerald-400/60 bg-neutral-950/60 text-emerald-200 hover:border-emerald-300 hover:text-emerald-100"
      : "bg-gradient-to-r from-emerald-500 to-cyan-400 text-neutral-950 hover:from-emerald-400 hover:to-cyan-300";

  const renderConnectButton = (label: string) => (
    <button
      type="button"
      onClick={() => open()}
      className={`${baseButton} ${variantClasses}`}
    >
      {label}
    </button>
  );

  if (!isConnected) {
    return renderConnectButton(connectLabel);
  }

  if (!showConnectedState) {
    return renderConnectButton("Wallet connected");
  }

  const truncatedAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "Wallet";

  return (
    <div className="flex items-center gap-2">
      <span className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-1 text-xs text-neutral-200">
        {truncatedAddress}
      </span>
      {showProfileButton ? (
        <Link
          href="/profile"
          className="rounded-xl bg-emerald-600 px-3 py-1 text-xs font-semibold text-neutral-50 transition hover:bg-emerald-500"
        >
          Profile
        </Link>
      ) : null}
      <button
        type="button"
        onClick={() => disconnect()}
        className="rounded-xl border border-neutral-800 px-3 py-1 text-xs font-semibold text-neutral-300 transition hover:border-neutral-600 hover:text-neutral-100"
      >
        Disconnect
      </button>
    </div>
  );
}

export default function ConnectWallet({
  showProfileButton = true,
  connectLabel,
  connectVariant,
  showConnectedState,
}: ConnectWalletProps) {
  const isReady = useWeb3ModalReady();

  if (!isReady) {
    return (
      <span className="inline-flex h-9 min-w-[96px] items-center justify-center rounded-xl border border-neutral-800 bg-neutral-900 text-xs text-neutral-500">
        Loading...
      </span>
    );
  }

  return (
    <WalletControls
      showProfileButton={showProfileButton}
      connectLabel={connectLabel}
      connectVariant={connectVariant}
      showConnectedState={showConnectedState}
    />
  );
}
