"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Brandmark, Footnote, Shell, ThemeToggle } from "@/components/Chrome";
import { useApp } from "@/context/AppProviders";
import { BOAT_CLASSES, SEED_INTAKE } from "@/lib/seed";
import type { Intake } from "@/lib/types";

const LABELS = [
  "Radius",
  "Vessel",
  "Schedule",
  "Programme",
  "Notice of Race",
  "GPS location",
];

export default function IntakePage() {
  const router = useRouter();
  const { intake, setIntake, skipToSeed, withLoad, rebuildForecast } = useApp();
  const [q, setQ] = useState(0);
  const [form, setForm] = useState<Intake>(intake ?? { ...SEED_INTAKE, skipped: false });

  const topo = useMemo(() => {
    if (!form.lat || !form.lon) return "";
    return `https://opentopomap.org/#map=15/${form.lat}/${form.lon}`;
  }, [form.lat, form.lon]);

  const goEntry = (next: Intake) =>
    withLoad("Building forecast…", async () => {
      setIntake(next);
      await rebuildForecast(next);
      router.push("/entry");
    });

  return (
    <Shell>
      <header className="mb-8 flex items-center justify-between">
        <Brandmark />
        <ThemeToggle />
      </header>
      <p className="mb-2 text-xs font-600 tracking-widest text-[var(--ink-dim)] uppercase">
        Intake {q + 1} / 6 · {LABELS[q]}
      </p>
      <div className="card p-5 md:p-8">
        {q === 0 && (
          <label className="block">
            Forecast radius (3–10 km)
            <input
              type="number"
              min={3}
              max={10}
              step={1}
              className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
              value={form.radiusKm}
              onChange={(e) => setForm({ ...form, radiusKm: Number(e.target.value) })}
            />
          </label>
        )}
        {q === 1 && (
          <div className="space-y-3">
            <label className="block">
              Boat class
              <select
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 py-3"
                value={form.vessel}
                onChange={(e) => setForm({ ...form, vessel: e.target.value })}
              >
                {BOAT_CLASSES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block">
              Average upwind speed (kt)
              <input
                type="number"
                min={2}
                max={25}
                step={0.1}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
                value={form.upwindKt}
                onChange={(e) => setForm({ ...form, upwindKt: Number(e.target.value) })}
              />
            </label>
            <label className="block">
              Minimum sailable floor (engine only — not shown as a badge)
              <input
                type="number"
                min={0}
                max={25}
                step={0.1}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
                value={form.floorKt}
                onChange={(e) => setForm({ ...form, floorKt: Number(e.target.value) })}
              />
            </label>
          </div>
        )}
        {q === 2 && (
          <div className="space-y-3">
            <label className="block">
              First start
              <input
                type="time"
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
                value={form.firstStart}
                onChange={(e) => setForm({ ...form, firstStart: e.target.value })}
              />
            </label>
            <label className="block">
              Approx end of racing
              <input
                type="time"
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
                value={form.endRacing}
                onChange={(e) => setForm({ ...form, endRacing: e.target.value })}
              />
            </label>
            <label className="block">
              Average race duration (min)
              <input
                type="number"
                min={10}
                max={120}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
                value={form.raceDurationMin}
                onChange={(e) => setForm({ ...form, raceDurationMin: Number(e.target.value) })}
              />
            </label>
          </div>
        )}
        {q === 3 && (
          <div className="space-y-3">
            <label className="block">
              Number of races
              <input
                type="number"
                min={1}
                max={15}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
                value={form.raceCount}
                onChange={(e) => setForm({ ...form, raceCount: Number(e.target.value) })}
              />
            </label>
            <label className="block">
              Time between races (min)
              <input
                type="number"
                min={5}
                max={60}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
                value={form.betweenMin}
                onChange={(e) => setForm({ ...form, betweenMin: Number(e.target.value) })}
              />
            </label>
            <label className="block">
              Race date
              <input
                type="date"
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
                value={form.raceDate}
                onChange={(e) => setForm({ ...form, raceDate: e.target.value })}
              />
            </label>
          </div>
        )}
        {q === 4 && (
          <label className="block">
            Paste Notice of Race, or leave blank
            <textarea
              rows={6}
              className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
              value={form.nor}
              onChange={(e) => setForm({ ...form, nor: e.target.value })}
              placeholder="No"
            />
          </label>
        )}
        {q === 5 && (
          <div className="space-y-3">
            <label className="block">
              Latitude
              <input
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
              />
            </label>
            <label className="block">
              Longitude
              <input
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-3"
                value={form.lon}
                onChange={(e) => setForm({ ...form, lon: e.target.value })}
              />
            </label>
            {topo && (
              <p className="text-sm">
                OpenTopoMap:{" "}
                <a className="underline" href={topo} target="_blank" rel="noreferrer">
                  {topo}
                </a>
                <span className="footnote mt-2 block">Optional screenshot — skip is fine for this demo.</span>
              </p>
            )}
          </div>
        )}
      </div>
      <div className="mt-5 flex flex-col gap-3 md:flex-row">
        {q > 0 && (
          <button type="button" className="ghost" onClick={() => setQ((n) => n - 1)}>
            Back
          </button>
        )}
        <button
          type="button"
          className="cta"
          onClick={() => {
            if (q < 5) setQ((n) => n + 1);
            else {
              void goEntry(form);
            }
          }}
        >
          {q < 5 ? "Next" : "Open Albie"}
        </button>
      </div>
      <button
        type="button"
        className="ghost mt-3"
        onClick={() => {
          skipToSeed();
          void goEntry({ ...SEED_INTAKE });
        }}
      >
        Skip — use seeded Cabrillo
      </button>
      <Footnote />
    </Shell>
  );
}
