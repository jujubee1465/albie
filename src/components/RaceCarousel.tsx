"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, type PointerEvent, type ReactNode } from "react";
import type { Race } from "@/lib/types";

function swipeIndex(startX: number, endX: number, idx: number, last: number) {
  const dx = endX - startX;
  if (dx < -40) return Math.min(last, idx + 1);
  if (dx > 40) return Math.max(0, idx - 1);
  return idx;
}

export function useRaceSwipe(races: Race[], currentId: string, hrefFor: (id: string) => string) {
  const router = useRouter();
  const start = useRef<{ x: number; y: number } | null>(null);
  const idx = Math.max(0, races.findIndex((r) => r.id === currentId));

  const go = useCallback(
    (next: number) => {
      const race = races[next];
      if (race && race.id !== currentId) router.push(hrefFor(race.id));
    },
    [races, currentId, hrefFor, router],
  );

  const onPointerDown = (e: PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!start.current) return;
    const { x, y } = start.current;
    start.current = null;
    const dx = e.clientX - x;
    const dy = e.clientY - y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    go(swipeIndex(x, e.clientX, idx, races.length - 1));
  };

  const onPointerCancel = () => {
    start.current = null;
  };

  return { idx, go, onPointerDown, onPointerUp, onPointerCancel };
}

export function RaceCarousel({
  races,
  currentId,
  hrefFor,
}: {
  races: Race[];
  currentId: string;
  hrefFor: (id: string) => string;
}) {
  const { idx, go, onPointerDown, onPointerUp, onPointerCancel } = useRaceSwipe(races, currentId, hrefFor);

  return (
    <div
      className="flex select-none items-center gap-1"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      role="tablist"
      aria-label="Races"
    >
      {races.map((r, i) => (
        <button
          key={r.id}
          type="button"
          role="tab"
          aria-selected={i === idx}
          onClick={() => go(i)}
          className={`min-w-[2.5rem] rounded-full px-2.5 py-1.5 text-sm tracking-wide transition ${
            i === idx
              ? "bg-[rgba(255,201,77,0.18)] font-800 text-[var(--gold)]"
              : "font-600 text-[var(--ink-dim)]"
          }`}
        >
          R{r.number}
        </button>
      ))}
    </div>
  );
}

export function RaceSwipePane({
  races,
  currentId,
  hrefFor,
  children,
  className,
}: {
  races: Race[];
  currentId: string;
  hrefFor: (id: string) => string;
  children: ReactNode;
  className?: string;
}) {
  const { onPointerDown, onPointerUp, onPointerCancel } = useRaceSwipe(races, currentId, hrefFor);
  return (
    <div className={className} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={onPointerCancel}>
      {children}
    </div>
  );
}
