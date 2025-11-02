"use client";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import Avatar from "boring-avatars";
import { useRouter } from "next/navigation";
import { useAccount, useDisconnect } from "wagmi";
import { useWeb3Modal } from "@web3modal/wagmi/react";
import { useWeb3ModalReady, useTheme } from "../app/AppProviders";
import { useProfileGateContext } from "./ProfileGateProvider";

type ConnectWalletProps = {
  connectLabel?: string;
  connectVariant?: "solid" | "outline";
  className?: string;
  showProfileLink?: boolean;
  showProfileButton?: boolean;
  showConnectedState?: boolean;
  onConnectClick?: () => void;
};

const shortAddr = (value?: string) => {
  if (!value) {
    return "";
  }
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
};

const avatarPalette = ["#0f172a", "#10b981", "#f5f5f5", "#1f2937", "#22d3ee"];

export default function ConnectWallet({
  connectLabel = "Login / Register",
  connectVariant = "solid",
  className = "",
  showProfileLink = true,
  showProfileButton,
  showConnectedState = true,
  onConnectClick,
}: ConnectWalletProps) {
  const wrapperClass = className ? `relative ${className}` : "relative";
  const { theme } = useTheme();
  const isLightTheme = theme === "light";
  const router = useRouter();
  const profileGate = useProfileGateContext();
  let web3Modal: ReturnType<typeof useWeb3Modal> | undefined;
  try {
    web3Modal = useWeb3Modal();
  } catch (error) {
    web3Modal = undefined;
  }
  const openWeb3Modal = web3Modal?.open;
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const isReady = useWeb3ModalReady();
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const shouldShowProfileLink = showProfileButton ?? showProfileLink;

  useEffect(() => {
    if (!isConnected) {
      setMenuOpen(false);
    }
  }, [isConnected]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    const handlePointer = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handlePointer);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handlePointer);
    };
  }, [menuOpen]);

  const handleConnect = useCallback(() => {
    if (onConnectClick) {
      onConnectClick();
    } else if (openWeb3Modal) {
      openWeb3Modal();
    }
  }, [onConnectClick, openWeb3Modal]);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  if (!isReady) {
    return (
      <span
        className={`inline-flex h-10 min-w-[140px] items-center justify-center rounded-xl border text-sm ${
          isLightTheme
            ? "border-black/10 bg-white text-neutral-600"
            : "border-neutral-800 bg-neutral-900 text-neutral-500"
        } ${className}`}
      >
        Loading...
      </span>
    );
  }

  if (!isConnected || !showConnectedState) {
    const baseButton =
      "inline-flex h-10 items-center justify-center rounded-xl px-5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";
    const variantClasses =
      connectVariant === "outline"
        ? "border border-emerald-500 bg-transparent text-emerald-500 hover:bg-emerald-500/10"
        : "bg-emerald-500 text-white shadow-sm hover:bg-emerald-600";
    return (
      <button
        type="button"
        onClick={handleConnect}
        className={`${baseButton} ${variantClasses} ${className}`.trim()}
      >
        {connectLabel}
      </button>
    );
  }

  return (
    <div ref={containerRef} className={wrapperClass}>
      <button
        type="button"
        onClick={toggleMenu}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleMenu();
          }
        }}
        className={`inline-flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
          isLightTheme
            ? "border-black/10 bg-white hover:border-black/20"
            : "border-white/10 bg-white/5 hover:border-white/20"
        }`}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-controls={menuId}
        title={address ?? ""}
        aria-label={address ? `Wallet menu for ${shortAddr(address)}` : "Wallet menu"}
      >
        <Avatar size={32} name={address ?? "mintaro"} variant="beam" colors={avatarPalette} />
      </button>
      {menuOpen ? (
        <div
          id={menuId}
          role="menu"
          className={`absolute right-0 mt-3 w-64 rounded-xl border p-3 shadow-xl backdrop-blur ${
            isLightTheme
              ? "border-black/10 bg-white/95 text-neutral-900"
              : "border-white/10 bg-zinc-900/95 text-neutral-100"
          }`}
        >
          {shouldShowProfileLink ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                if (profileGate.loading) {
                  return;
                }
                if (profileGate.profileRoute) {
                  router.replace(profileGate.profileRoute);
                } else {
                  profileGate.open();
                }
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                isLightTheme
                  ? "text-neutral-800 hover:bg-black/5 disabled:text-neutral-400"
                  : "text-neutral-200 hover:bg-white/5 disabled:text-neutral-500"
              }`}
              disabled={profileGate.loading}
            >
              <Avatar size={20} name={address ?? "mintaro-profile"} variant="beam" colors={avatarPalette} />
              <span>{profileGate.profileRoute ? "Profile" : "Create profile"}</span>
            </button>
          ) : null}
          <div
            className={`${shouldShowProfileLink ? "mt-2" : ""} select-text rounded-lg border px-3 py-2 text-xs font-semibold tracking-wide ${
              isLightTheme
                ? "border-black/10 bg-neutral-100 text-neutral-700"
                : "border-white/5 bg-black/20 text-neutral-300"
            }`}
            title={address ?? ""}
          >
            <span className="font-mono">
              {address ? `${address.slice(0, 6)}.........${address.slice(-6)}` : ""}
            </span>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              if (disconnect) {
                disconnect();
              }
            }}
            className={`mt-2 w-full rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 ${
              isLightTheme ? "text-red-500 hover:bg-black/5" : "text-red-400 hover:bg-white/5"
            }`}
          >
            Disconnect
          </button>
        </div>
      ) : null}
    </div>
  );
}


