"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppProviders";

const DISTANCE = 160;
const HOLD_MS = 800;
const WHEEL_DISTANCE = 280;

export function PullRefresh({ children }: { children: React.ReactNode }) {
  const { withLoad, loading, rebuildForecast } = useApp();
  const scroller = useRef<HTMLDivElement>(null);
  const startY = useRef(0);
  const tracking = useRef(false);
  const pullRef = useRef(0);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wheelAcc = useRef(0);
  const wheelAt = useRef(0);
  const [pull, setPull] = useState(0);
  const [holding, setHolding] = useState(false);

  const refresh = useCallback(() => {
    void withLoad("Updating forecast…", () => rebuildForecast());
  }, [withLoad, rebuildForecast]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;

    const atTop = () => el.scrollTop <= 2;
    const atBottom = () => el.scrollTop + el.clientHeight >= el.scrollHeight - 2;

    const clearHold = () => {
      if (holdTimer.current) clearTimeout(holdTimer.current);
      holdTimer.current = null;
      setHolding(false);
    };

    const armHold = () => {
      if (holdTimer.current || loading) return;
      setHolding(true);
      holdTimer.current = setTimeout(() => {
        holdTimer.current = null;
        tracking.current = false;
        pullRef.current = 0;
        setPull(0);
        setHolding(false);
        refresh();
      }, HOLD_MS);
    };

    const setAmount = (raw: number) => {
      pullRef.current = raw;
      setPull(Math.min(raw, DISTANCE));
      if (raw >= DISTANCE) armHold();
      else clearHold();
    };

    const interactive = (t: EventTarget | null) =>
      t instanceof Element && t.closest("button, a, input, select, textarea, label");

    const onPointerDown = (e: PointerEvent) => {
      if (loading || interactive(e.target)) {
        tracking.current = false;
        return;
      }
      const mouse = e.pointerType === "mouse" || e.pointerType === "pen";
      if (!mouse && !atTop() && !atBottom()) {
        tracking.current = false;
        return;
      }
      tracking.current = true;
      startY.current = e.clientY;
      clearHold();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!tracking.current || loading) return;
      const dy = e.clientY - startY.current;
      const mouse = e.pointerType === "mouse" || e.pointerType === "pen";
      const allowUp = mouse || atBottom();
      const allowDown = mouse || atTop();
      if ((dy > 0 && allowDown) || (dy < 0 && allowUp)) {
        if (mouse || atTop() || atBottom()) e.preventDefault();
        setAmount(Math.abs(dy));
      } else {
        setAmount(0);
      }
    };

    const onPointerUp = () => {
      if (!tracking.current) return;
      tracking.current = false;
      clearHold();
      setAmount(0);
    };

    const onWheel = (e: WheelEvent) => {
      if (loading) return;
      const now = Date.now();
      if (now - wheelAt.current > 400) {
        wheelAcc.current = 0;
        clearHold();
      }
      wheelAt.current = now;
      wheelAcc.current += e.deltaY;

      const swipeDown = wheelAcc.current < 0;
      const swipeUp = wheelAcc.current > 0;
      const enough = Math.abs(wheelAcc.current) >= WHEEL_DISTANCE;
      if (!enough) return;
      if ((atTop() && swipeDown) || (atBottom() && swipeUp)) {
        e.preventDefault();
        setAmount(DISTANCE);
      }
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      clearHold();
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerUp);
      el.removeEventListener("wheel", onWheel);
    };
  }, [loading, refresh]);

  const label = holding
    ? "Hold to update…"
    : pull >= DISTANCE
      ? "Hold to update…"
      : "Swipe long, then hold";

  return (
    <div ref={scroller} className="min-h-dvh overflow-y-auto overscroll-contain">
      <div
        className="flex items-center justify-center overflow-hidden text-xs font-600 text-[var(--gold)]"
        style={{ height: (pull / DISTANCE) * 56, opacity: Math.min(1, pull / 80) }}
      >
        {label}
      </div>
      {children}
    </div>
  );
}
