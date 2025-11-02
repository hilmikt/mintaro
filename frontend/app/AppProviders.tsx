// app/AppProviders.tsx
"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { wagmiConfig, projectId, chains } from "../lib/wagmi";
import { createWeb3Modal } from "@web3modal/wagmi/react";
import ProfileGateProvider from "../components/ProfileGateProvider";

const queryClient = new QueryClient();
let modalClient: ReturnType<typeof createWeb3Modal> | undefined;

const Web3ModalReadyContext = createContext(false);
export const useWeb3ModalReady = () => useContext(Web3ModalReadyContext);

type Theme = "light" | "dark";

const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void }>(
  {
    theme: "dark",
    toggleTheme: () => {},
  }
);

export const useTheme = () => useContext(ThemeContext);

const THEME_STORAGE_KEY = "mintaro-theme";

const initializeWeb3Modal = () => {
  if (modalClient || typeof window === "undefined") {
    return modalClient;
  }

  modalClient = createWeb3Modal({
    wagmiConfig,
    projectId,
    defaultChain: chains[0],
  });

  return modalClient;
};

export default function Providers({ children }: { children: React.ReactNode }) {
  const [isWeb3ModalReady, setWeb3ModalReady] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const client = initializeWeb3Modal();
    if (client) {
      setWeb3ModalReady(true);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY) as Theme | null;
    if (stored === "light" || stored === "dark") {
      setTheme(stored);
      return;
    }
    const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    setTheme(prefersLight ? "light" : "dark");
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const themeValue = useMemo(
    () => ({
      theme,
      toggleTheme,
    }),
    [theme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={themeValue}>
      <Web3ModalReadyContext.Provider value={isWeb3ModalReady}>
        <WagmiProvider config={wagmiConfig}>
          <QueryClientProvider client={queryClient}>
            <ProfileGateProvider>{children}</ProfileGateProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </Web3ModalReadyContext.Provider>
    </ThemeContext.Provider>
  );
}
