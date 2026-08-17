"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppProviders";

const THRESHOLD = 64;

export function PullRefresh({ children }: { children: React.ReactNode }) {
  const { withLoad, loading } = useApp();
  const scroller = useRef<HTMLDivElement>(null);
  const startY = useRef(0);
  const tracking = useRef(false);
  const pullRef = useRef(0);
  const [pull, setPull] = useState(0);

  const refresh = useCallback(() => {
    void withLoad("Updating forecast…", async () => undefined, 1400);
  }, [withLoad]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;

    const onStart = (e: TouchEvent) => {
      if (loading || el.scrollTop > 2) {
        tracking.current = false;
        return;
      }
      tracking.current = true;
      startY.current = e.touches[0].clientY;
    };

    const onMove = (e: TouchEvent) => {
      if (!tracking.current || loading) return;
      const dy = e.touches[0].clientY - startY.current;
      if (dy > 0 && el.scrollTop <= 0) {
        e.preventDefault();
        const next = Math.min(dy * 0.45, 96);
        pullRef.current = next;
        setPull(next);
      } else {
        pullRef.current = 0;
        setPull(0);
      }
    };

    const onEnd = () => {
      if (!tracking.current) return;
      tracking.current = false;
      if (pullRef.current >= THRESHOLD) refresh();
      pullRef.current = 0;
      setPull(0);
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [loading, refresh]);

  return (
    <div ref={scroller} className="min-h-dvh overflow-y-auto overscroll-contain">
      <div
        className="flex items-center justify-center overflow-hidden text-xs font-600 text-[var(--gold)]"
        style={{ height: pull, opacity: Math.min(1, pull / THRESHOLD) }}
      >
        {pull >= THRESHOLD ? "Release to update" : "Pull to update"}
      </div>
      {children}
    </div>
  );
}
