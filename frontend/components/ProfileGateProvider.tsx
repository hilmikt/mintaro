"use client";

import { createContext, useContext, useMemo, useState } from "react";
import Modal from "./Modal";
import ProfileForm, {
  PROFILE_FORM_DESCRIPTION_ID,
  PROFILE_FORM_TITLE_ID,
} from "./ProfileForm";
import { useProfileGate } from "../hooks/useProfileGate";

type ProfileGateContextValue = {
  open: () => void;
  close: () => void;
  loading: boolean;
  shouldOpenModal: boolean;
  error: string | null;
  profileRoute: string | null;
  address: string | null;
  retry: () => Promise<void>;
};

const ProfileGateContext = createContext<ProfileGateContextValue | undefined>(undefined);

export function useProfileGateContext(): ProfileGateContextValue {
  const value = useContext(ProfileGateContext);
  if (!value) {
    throw new Error("useProfileGateContext must be used within a ProfileGateProvider");
  }
  return value;
}

type ProfileGateProviderProps = {
  children: React.ReactNode;
};

export default function ProfileGateProvider({ children }: ProfileGateProviderProps) {
  const gate = useProfileGate();
  const [isSaving, setIsSaving] = useState(false);

  const contextValue = useMemo<ProfileGateContextValue>(
    () => ({
      open: gate.openModal,
      close: gate.closeModal,
      loading: gate.loading,
      shouldOpenModal: gate.shouldOpenModal,
      error: gate.error,
      profileRoute: gate.profileRoute,
      address: gate.address,
      retry: gate.retry,
    }),
    [
      gate.address,
      gate.error,
      gate.loading,
      gate.openModal,
      gate.closeModal,
      gate.profileRoute,
      gate.retry,
      gate.shouldOpenModal,
    ]
  );

  return (
    <ProfileGateContext.Provider value={contextValue}>
      {children}
      <Modal
        isOpen={gate.shouldOpenModal}
        onClose={gate.closeModal}
        disableDismiss={isSaving}
        titleId={PROFILE_FORM_TITLE_ID}
        descriptionId={PROFILE_FORM_DESCRIPTION_ID}
      >
        <div className="mx-auto flex h-full max-w-5xl flex-col">
          {gate.error ? (
            <div className="mb-5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
              <p>{gate.error}</p>
              <button
                type="button"
                onClick={() => gate.retry()}
                className="mt-3 inline-flex items-center rounded-lg border border-amber-300/50 px-3 py-1 text-xs font-semibold text-amber-200 transition hover:border-amber-200 hover:text-amber-100"
              >
                Retry lookup
              </button>
            </div>
          ) : null}
          {gate.address ? (
            <ProfileForm
              address={gate.address}
              loadingProfile={gate.loading}
              onSavingChange={setIsSaving}
              onSuccess={() => {
                void gate.retry();
              }}
            />
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-neutral-300">
              Connect your wallet to start building a profile.
            </div>
          )}
        </div>
      </Modal>
    </ProfileGateContext.Provider>
  );
}
