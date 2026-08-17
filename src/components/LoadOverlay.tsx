"use client";

import { useApp } from "@/context/AppProviders";

export function LoadOverlay() {
  const { loading, loadMessage } = useApp();
  if (!loading) return null;
  return (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/92 px-8">
      <div className="mb-6 h-3 w-3 rounded-full bg-[var(--gold)] dot-pulse" />
      <div className="mb-3 text-sm font-700 tracking-[0.2em] text-[var(--gold)]">ALBIE</div>
      <p className="mb-6 text-center text-[var(--gold)]">{loadMessage}</p>
      <div className="load-bar w-full max-w-xs">
        <i />
      </div>
    </div>
  );
}

export function TapeToast() {
  const { tapeToast } = useApp();
  if (!tapeToast) return null;
  return (
    <div className="fixed bottom-6 left-1/2 z-[70] w-[min(92vw,420px)] -translate-x-1/2 rounded-2xl border border-[var(--line)] bg-[var(--panel)] px-4 py-3 text-center text-sm text-[var(--ink-hi)]">
      {tapeToast}
      <div className="footnote mt-1">Albie’s user and data loops are mocked. Forecasts do not save or learn yet.</div>
    </div>
  );
}
