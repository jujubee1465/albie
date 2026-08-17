"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { SEED_INTAKE, SESSION as SEED_SESSION } from "@/lib/seed";
import type { Intake, Session } from "@/lib/types";
import type { VenueLog } from "@/lib/engine/logs";
import { readLogs, venueKey, writeLog } from "@/lib/venueLogs";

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
  session: Session;
  rebuildForecast: (nextIntake?: Intake) => Promise<void>;
  tapeToast: string | null;
  addLog: (log: Omit<VenueLog, "at" | "venueKey">) => Promise<void>;
};

const Ctx = createContext<AppState | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [loading, setLoading] = useState(false);
  const [loadMessage, setLoadMessage] = useState("Loading…");
  const [intake, setIntakeState] = useState<Intake | null>(null);
  const [session, setSession] = useState<Session>(SEED_SESSION);
  const [tapeToast, setTapeToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback((t: Theme) => setThemeState(t), []);

  const withLoad = useCallback(async (message: string, fn: () => void | Promise<void>, ms = 0) => {
    setLoadMessage(message);
    setLoading(true);
    if (ms) await new Promise((r) => setTimeout(r, ms));
    try {
      await fn();
    } finally {
      setLoading(false);
    }
  }, []);

  const rebuildForecast = useCallback(async (nextIntake?: Intake) => {
    const i = nextIntake ?? intake ?? SEED_INTAKE;
    const logs = readLogs();
    try {
      const res = await fetch("/api/forecast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intake: i, logs, prior: session }),
      });
      if (!res.ok) throw new Error("forecast failed");
      const next = (await res.json()) as Session;
      setSession(next);
    } catch {
      /* keep last session */
    }
  }, [intake, session]);

  const setIntake = useCallback((i: Intake) => {
    setIntakeState(i);
  }, []);

  const skipToSeed = useCallback(() => {
    setIntakeState({ ...SEED_INTAKE });
  }, []);

  const addLog = useCallback(
    async (log: Omit<VenueLog, "at" | "venueKey">) => {
      writeLog({
        ...log,
        at: new Date().toISOString(),
        venueKey: venueKey(session.lat, session.lon),
      });
      setTapeToast(`Logged R${log.raceNumber} — next build will use it`);
      setTimeout(() => setTapeToast(null), 2800);
      await rebuildForecast();
    },
    [rebuildForecast, session.lat, session.lon],
  );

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
      session,
      rebuildForecast,
      tapeToast,
      addLog,
    }),
    [
      theme,
      setTheme,
      loading,
      loadMessage,
      withLoad,
      intake,
      setIntake,
      skipToSeed,
      session,
      rebuildForecast,
      tapeToast,
      addLog,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp outside providers");
  return ctx;
}
