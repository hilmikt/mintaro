"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "wagmi";
import { getProfileByAddress } from "../lib/profileService";
import { resolveRouteForRole } from "../lib/profileRoutes";

type ProfileGateState = {
  address: `0x${string}` | null;
  loading: boolean;
  shouldOpenModal: boolean;
  error: string | null;
  openModal: () => void;
  closeModal: () => void;
  retry: () => Promise<void>;
  isConnected: boolean;
  profileRoute: string | null;
};

export function useProfileGate(): ProfileGateState {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const [loading, setLoading] = useState(false);
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const requestIdRef = useRef(0);
  const dismissedRef = useRef(dismissed);
  const redirectedKeyRef = useRef<string | null>(null);
  const [profileRoute, setProfileRoute] = useState<string | null>(null);

  useEffect(() => {
    dismissedRef.current = dismissed;
  }, [dismissed]);

  useEffect(() => {
    // Reset gating state when the account disconnects.
    if (!isConnected || !address) {
      setLoading(false);
      setError(null);
      setDismissed(false);
      setShouldOpenModal(false);
      redirectedKeyRef.current = null;
      setProfileRoute(null);
    }
  }, [address, isConnected]);

  const performCheck = useCallback(
    async (targetAddress: string) => {
      const currentRequest = ++requestIdRef.current;
      setLoading(true);
      setError(null);

      try {
        const result = await getProfileByAddress(targetAddress);
        if (requestIdRef.current !== currentRequest) {
          return;
        }

        if (result?.profile) {
          setShouldOpenModal(false);
          setDismissed(false);

          const route = resolveRouteForRole(result.profile.role);
          setProfileRoute(route);
          const key = `${targetAddress}:${route}`;
          if (redirectedKeyRef.current !== key) {
            redirectedKeyRef.current = key;
            router.replace(route);
          }
        } else {
          setProfileRoute(null);
          setShouldOpenModal(!dismissedRef.current);
        }
      } catch (err) {
        if (requestIdRef.current !== currentRequest) {
          return;
        }
        const message = err instanceof Error ? err.message : "Failed to load profile";
        setError(message);
        setProfileRoute(null);
        setShouldOpenModal(!dismissedRef.current);
      } finally {
        if (requestIdRef.current === currentRequest) {
          setLoading(false);
        }
      }
    },
    [router]
  );

  useEffect(() => {
    if (!address || !isConnected) {
      return;
    }
    redirectedKeyRef.current = null;
    setDismissed(false);
    void performCheck(address);
  }, [address, isConnected, performCheck]);

  const retry = useCallback(async () => {
    if (!address || !isConnected) {
      return;
    }
    await performCheck(address);
  }, [address, isConnected, performCheck]);

  const closeModal = useCallback(() => {
    setDismissed(true);
    setShouldOpenModal(false);
  }, []);

  const openModal = useCallback(() => {
    if (!address || !isConnected) {
      return;
    }
    setDismissed(false);
    setShouldOpenModal(true);
  }, [address, isConnected]);

  return {
    address: address ?? null,
    loading,
    shouldOpenModal,
    error,
    openModal,
    closeModal,
    retry,
    isConnected,
    profileRoute,
  };
}
