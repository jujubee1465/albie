"use client";

import Link from "next/link";
import type { Race } from "@/lib/types";

export function RaceCard({ race }: { race: Race }) {
  const tack =
    race.tack === "Square" ? `Square ${race.tackPct}/${100 - race.tackPct}` : `${race.tack} ${race.tackPct}%`;
  const puff =
    race.puffSide === "0" ? "≈0°" : `+${race.puffDeg}° ${race.puffSide}`;

  return (
    <Link
      href={`/races/${race.id}`}
      className="card mb-3 flex items-center justify-between px-[18px] py-4 hover:brightness-110"
    >
      <div>
        <div className="text-[20px] font-800">R{race.number}</div>
        <div className="mt-0.5 text-xs text-[var(--ink-dim)]">Start {race.start}</div>
      </div>
      <div className="text-right text-[13px]">
        <div className="text-[10.5px] font-600 tracking-wide text-[var(--ink-dim)] uppercase">{race.regime}</div>
        <div className="mt-0.5 text-[15px] font-700 text-[var(--ink-hi)]">{tack}</div>
        <div className="mt-0.5 font-600 text-[var(--gold)]">{puff}</div>
      </div>
    </Link>
  );
}

export function StatCard({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="card px-3.5 py-4">
      <div className="mb-1.5 text-[9.5px] font-700 tracking-wide text-[var(--ink-dim)] uppercase">{label}</div>
      <div className="text-[19px] font-800">{value}</div>
      <div className="mt-1.5 text-xs leading-snug text-[var(--ink-dim)]">{note}</div>
    </div>
  );
}
