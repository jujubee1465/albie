"use client";

import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppProviders";

export function ThemeToggle() {
  const { theme, setTheme } = useApp();
  return (
    <button
      type="button"
      className="ghost !w-auto px-3 py-1.5 text-xs tracking-wide"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}

export function Brandmark() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="h-2.5 w-2.5 rounded-full bg-[var(--gold)] shadow-[0_0_12px_rgba(255,201,77,0.7)]" />
      <span className="text-sm font-700 tracking-[0.2em] text-[var(--ink-hi)]">ALBIE</span>
    </div>
  );
}

export function ForecastHeader({ trailing }: { trailing?: React.ReactNode }) {
  const router = useRouter();
  const { withLoad, rebuildForecast } = useApp();
  return (
    <header className="mb-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          className="ghost !w-auto px-3 py-1.5 text-xs tracking-wide"
          onClick={() => void withLoad("Opening details…", () => router.push("/intake"))}
        >
          Edit details
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="ghost !w-auto px-3 py-1.5 text-xs tracking-wide"
            onClick={() => void withLoad("Updating forecast…", () => rebuildForecast())}
          >
            Refresh
          </button>
          <ThemeToggle />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <Brandmark />
        {trailing}
      </div>
    </header>
  );
}

export function Footnote() {
  return (
    <p className="footnote mt-6">
      Logs stay on this device and change the next forecast build. Nothing is synced to the cloud.
    </p>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-5 md:max-w-5xl md:px-8 md:py-8">
      {children}
    </div>
  );
}
