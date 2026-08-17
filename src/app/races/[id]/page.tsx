"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Accordion } from "@/components/Accordion";
import { ForecastHeader, Footnote, Shell } from "@/components/Chrome";
import { PullRefresh } from "@/components/PullRefresh";
import { GaugeChart } from "@/components/GaugeChart";
import { MapOverlay } from "@/components/MapOverlay";
import { StatCard } from "@/components/RaceCard";
import { CalibrationBlock, TapeCard } from "@/components/TapeCard";
import { SESSION } from "@/lib/seed";
import { useApp } from "@/context/AppProviders";

export default function RaceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { withLoad } = useApp();
  const race = SESSION.races.find((r) => r.id === id);

  if (!race) {
    return (
      <Shell>
        <p>Race not found.</p>
        <Link href="/session">Overview</Link>
      </Shell>
    );
  }

  const tackValue =
    race.tack === "Square" ? `SQUARE ${race.tackPct}/${100 - race.tackPct}` : `${race.tack.toUpperCase()} ${race.tackPct}%`;

  return (
    <PullRefresh>
    <Shell>
      <ForecastHeader />
      <p className="mb-2 text-[12px] text-[var(--ink-dim)]">Swipe up or down to update forecast</p>
      <div className="mb-3.5 flex items-center justify-between">
        <Link href="/session" className="text-[13px] font-600 text-[var(--ink-dim)]">
          ‹ Overview
        </Link>
        <span className="text-xs text-[var(--ink-dim)]">
          Warning {race.warning} · Start {race.start}
        </span>
      </div>
      <h1 className="text-[30px] font-800 tracking-tight">Race {race.number}</h1>
      <p className="mb-[18px] text-[13px] text-[var(--ink-dim)]">
        {race.windKt.toFixed(1)} kt @ {race.windDeg}° {race.windCardinal} at the gun
      </p>

      <GaugeChart degrees={race.puffDeg} side={race.puffSide} />
      <p className="mb-3.5 text-center text-[13px] font-600 text-[var(--gold)]">● {race.puffNote}</p>

      <div className="mb-3.5 grid grid-cols-2 gap-2.5">
        <StatCard label="Shift Regime" value={race.regime} note={race.regimeNote} />
        <StatCard label="Favored Tack" value={tackValue} note={race.tackNote} />
      </div>

      <button
        type="button"
        className="cta mb-4"
        onClick={() => void withLoad("Sun Mode…", () => router.push(`/races/${race.id}/sun`))}
      >
        Sun Mode
      </button>

      <Accordion title="Wind Trace & Progression">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[320px] border-collapse text-[13px]">
            <thead>
              <tr>
                <th className="border-b border-[var(--line)] px-2.5 py-2 text-left text-[11px] font-600 tracking-wide text-[var(--ink-dim)] uppercase">
                  Time
                </th>
                <th className="border-b border-[var(--line)] px-2.5 py-2 text-left text-[11px] font-600 tracking-wide text-[var(--ink-dim)] uppercase">
                  Speed
                </th>
                <th className="border-b border-[var(--line)] px-2.5 py-2 text-left text-[11px] font-600 tracking-wide text-[var(--ink-dim)] uppercase">
                  Dir
                </th>
              </tr>
            </thead>
            <tbody>
              {race.progression.map((p) => (
                <tr key={p.time}>
                  <td className="border-b border-[var(--line)] px-2.5 py-2 font-600">{p.time}</td>
                  <td className="border-b border-[var(--line)] px-2.5 py-2 font-600">{p.speed}</td>
                  <td className="border-b border-[var(--line)] px-2.5 py-2 font-600">{p.dir}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[var(--ink-dim)]">{race.range}</p>
      </Accordion>

      <Accordion title="Local Venue Effects & Chart" defaultOpen>
        <MapOverlay
          lat={SESSION.lat}
          lon={SESSION.lon}
          flag={SESSION.venueFlag}
          windDeg={race.windDeg}
          puffDeg={race.puffDeg}
          puffSide={race.puffSide}
        />
        <p className="mt-1.5 text-[var(--ink-dim)]">
          Vectors on OpenTopoMap (north up): wind (white), puff bias (gold), swell (green), new chop (blue).
        </p>
      </Accordion>

      <Accordion title="Tide & Current">{race.tide}</Accordion>

      <Accordion title="Coach Tips">
        <ul className="m-0 list-none p-0">
          {race.tips.map((t) => (
            <li key={t} className="relative my-2 pl-5 before:absolute before:top-2 before:left-0 before:h-1.5 before:w-1.5 before:rounded-full before:bg-[var(--gold)] before:content-['']">
              {t}
            </li>
          ))}
        </ul>
      </Accordion>

      <Accordion title="Calibration (data loop)">
        <CalibrationBlock {...SESSION.calibration} />
      </Accordion>

      <TapeCard raceId={race.id} number={race.number} />
      <Footnote />
    </Shell>
    </PullRefresh>
  );
}
