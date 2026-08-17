"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { SEED_INTAKE } from "@/lib/seed";
import type { Intake } from "@/lib/types";

type Theme = "dark" | "light";

type AppState = {
  theme: Theme;
  setTheme: (t: Theme) => void;
  loading: boolean;
  loadMessage: string;
  withLoad: (message: string, fn: () => void | Promise<void>, ms?: number) => Promise<void>;
  intake: Intake | null;
  setIntake: (i: Intake) => void;
  skipToSeed: () => void;
  tapeToast: string | null;
  mockLog: (raceId: string) => void;
};

const Ctx = createContext<AppState | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [loading, setLoading] = useState(false);
  const [loadMessage, setLoadMessage] = useState("Loading…");
  const [intake, setIntake] = useState<Intake | null>(null);
  const [tapeToast, setTapeToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback((t: Theme) => setThemeState(t), []);

  const withLoad = useCallback(async (message: string, fn: () => void | Promise<void>, ms = 700) => {
    setLoadMessage(message);
    setLoading(true);
    await new Promise((r) => setTimeout(r, ms));
    await fn();
    setLoading(false);
  }, []);

  const skipToSeed = useCallback(() => {
    setIntake({ ...SEED_INTAKE });
  }, []);

  const mockLog = useCallback((raceId: string) => {
    setTapeToast(`Logged for Cabrillo · R${raceId} — not stored`);
    setTimeout(() => setTapeToast(null), 2800);
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      loading,
      loadMessage,
      withLoad,
      intake,
      setIntake,
      skipToSeed,
      tapeToast,
      mockLog,
    }),
    [theme, setTheme, loading, loadMessage, withLoad, intake, skipToSeed, tapeToast, mockLog],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp outside providers");
  return ctx;
}
