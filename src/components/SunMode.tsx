"use client";

import Link from "next/link";
import type { Race } from "@/lib/types";
import { SESSION } from "@/lib/seed";

export function SunMode({ race }: { race: Race }) {
  const puff = `+${race.puffDeg}° ${race.puffSide}`;
  const tack = race.tack === "Square" ? `SQUARE ${race.tackPct}/${100 - race.tackPct}` : `${race.tack.toUpperCase()} ${race.tackPct}%`;

  return (
    <div className="min-h-screen bg-black px-4 py-6 text-white md:px-10">
      <div className="mx-auto max-w-lg md:max-w-3xl">
        <div className="mb-5 flex items-center justify-between">
          <div className="text-[24px] font-800 md:text-4xl">Race {race.number}</div>
          <div className="flex gap-1.5">
            {SESSION.races.map((r) => (
              <Link
                key={r.id}
                href={`/races/${r.id}/sun`}
                className={`h-2 w-2 rounded-full ${r.id === race.id ? "bg-[#ffc94d]" : "bg-[#333]"}`}
              />
            ))}
          </div>
        </div>
        <div className="mb-3 rounded-[18px] bg-[#111] p-5 text-center md:p-10">
          <div className="mb-2 text-xs font-700 tracking-[0.15em] text-[#888] uppercase">Puff Bias</div>
          <div className="text-[44px] font-800 text-[#ffc94d] md:text-7xl">{puff}</div>
        </div>
        <div className="mb-3 rounded-[18px] bg-[#111] p-5 text-center md:p-10">
          <div className="mb-2 text-xs font-700 tracking-[0.15em] text-[#888] uppercase">Shift Regime</div>
          <div className="text-[44px] font-800 md:text-7xl">{race.regime.toUpperCase()}</div>
        </div>
        <div className="mb-8 rounded-[18px] bg-[#111] p-5 text-center md:p-10">
          <div className="mb-2 text-xs font-700 tracking-[0.15em] text-[#888] uppercase">Favored Tack</div>
          <div className="text-[44px] font-800 md:text-7xl">{tack}</div>
        </div>
        <Link href={`/races/${race.id}`} className="ghost block text-center text-[#ffc94d]">
          Back to detail
        </Link>
      </div>
    </div>
  );
}
