"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import type { Race } from "@/lib/types";

const THRESHOLD = 56;

function isInteractive(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest("a, button, input, textarea, select, label"));
}

export function useRaceSwipe(
  races: Race[],
  currentId: string,
  hrefFor: (id: string) => string,
  opts?: { keys?: boolean },
) {
  const router = useRouter();
  const start = useRef<{ x: number; y: number; id: number; locked?: "h" | "v" } | null>(null);
  const idx = Math.max(0, races.findIndex((r) => r.id === currentId));
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const prevIdx = useRef(idx);
  const [enterFrom, setEnterFrom] = useState<"left" | "right">("right");

  const go = useCallback(
    (next: number) => {
      const clamped = Math.min(races.length - 1, Math.max(0, next));
      const race = races[clamped];
      if (!race || race.id === currentId) {
        setDragX(0);
        setDragging(false);
        return;
      }
      if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(8);
      router.push(hrefFor(race.id));
    },
    [races, currentId, hrefFor, router],
  );

  useEffect(() => {
    if (idx > prevIdx.current) setEnterFrom("right");
    else if (idx < prevIdx.current) setEnterFrom("left");
    prevIdx.current = idx;
    setDragX(0);
    setDragging(false);
  }, [idx]);

  useEffect(() => {
    const prev = races[idx - 1];
    const next = races[idx + 1];
    if (prev) router.prefetch(hrefFor(prev.id));
    if (next) router.prefetch(hrefFor(next.id));
  }, [races, idx, hrefFor, router]);

  useEffect(() => {
    if (!opts?.keys) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(idx - 1);
      if (e.key === "ArrowRight") go(idx + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, idx, opts?.keys]);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!start.current || start.current.id !== e.pointerId) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    if (!start.current.locked) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      start.current.locked = Math.abs(dx) >= Math.abs(dy) ? "h" : "v";
      if (start.current.locked === "v") return;
    }
    if (start.current.locked !== "h") return;
    const atStart = idx === 0 && dx > 0;
    const atEnd = idx === races.length - 1 && dx < 0;
    setDragX(atStart || atEnd ? dx * 0.22 : dx);
  };

  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    if (!start.current || start.current.id !== e.pointerId) return;
    const { x, locked } = start.current;
    start.current = null;
    setDragging(false);
    const dx = e.clientX - x;
    if (locked !== "h" || Math.abs(dx) < THRESHOLD) {
      setDragX(0);
      return;
    }
    go(dx < 0 ? idx + 1 : idx - 1);
  };

  const onPointerCancel = () => {
    start.current = null;
    setDragging(false);
    setDragX(0);
  };

  return { idx, go, dragX, dragging, enterFrom, onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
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
  const { idx, go } = useRaceSwipe(races, currentId, hrefFor, { keys: true });
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ left: 0, width: 0 });

  useLayoutEffect(() => {
    const list = listRef.current;
    const btn = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !btn) return;
    setPill({ left: btn.offsetLeft, width: btn.offsetWidth });
  }, [idx, races.length]);

  return (
    <div ref={listRef} className="race-tabs relative flex select-none items-center" role="tablist" aria-label="Races">
      <span
        className="race-pill pointer-events-none absolute top-0 h-full rounded-full"
        style={{ left: pill.left, width: pill.width }}
      />
      {races.map((r, i) => (
        <button
          key={r.id}
          type="button"
          role="tab"
          aria-selected={i === idx}
          onClick={() => go(i)}
          className={`relative z-[1] min-w-[2.6rem] px-2.5 py-1.5 text-sm tracking-wide transition-colors duration-200 ${
            i === idx ? "font-800 text-[var(--gold)]" : "font-600 text-[var(--ink-dim)]"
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
  const { dragX, dragging, enterFrom, onPointerDown, onPointerMove, onPointerUp, onPointerCancel } = useRaceSwipe(
    races,
    currentId,
    hrefFor,
  );

  return (
    <div
      className={`touch-pan-y ${className ?? ""}`}
      onPointerDown={(e) => {
        if (isInteractive(e.target)) return;
        onPointerDown(e);
      }}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <div
        key={currentId}
        className={!dragging && dragX === 0 ? (enterFrom === "right" ? "race-slide-right" : "race-slide-left") : undefined}
        style={
          dragging || dragX
            ? {
                transform: `translateX(${dragX}px)`,
                transition: dragging ? "none" : "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
              }
            : undefined
        }
      >
        {children}
      </div>
    </div>
  );
}
