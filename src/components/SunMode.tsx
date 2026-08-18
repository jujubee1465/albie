"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Race } from "@/lib/types";
import { RaceCarousel, RaceSwipePane } from "@/components/RaceCarousel";
import { useApp } from "@/context/AppProviders";

export function SunMode({ race }: { race: Race }) {
  const puff = `+${race.puffDeg}° ${race.puffSide}`;
  const tack = race.tack === "Square" ? `SQUARE ${race.tackPct}/${100 - race.tackPct}` : `${race.tack.toUpperCase()} ${race.tackPct}%`;
  const router = useRouter();
  const { withLoad, rebuildForecast, session } = useApp();

  return (
    <div className="min-h-screen bg-black px-4 py-6 text-white md:px-10">
        <div className="mx-auto max-w-lg md:max-w-3xl">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="ghost !w-auto px-3 py-1.5 text-xs tracking-wide text-[#ffc94d]"
                onClick={() => void withLoad("Opening details…", () => router.push("/intake"))}
              >
                Edit details
              </button>
              <button
                type="button"
                className="ghost !w-auto px-3 py-1.5 text-xs tracking-wide text-[#ffc94d]"
                onClick={() => void withLoad("Updating forecast…", () => rebuildForecast())}
              >
                Refresh
              </button>
            </div>
            <RaceCarousel races={session.races} currentId={race.id} hrefFor={(id) => `/races/${id}/sun`} />
          </div>
          <RaceSwipePane
            races={session.races}
            currentId={race.id}
            hrefFor={(id) => `/races/${id}/sun`}
            className="select-none"
          >
            <div className="mb-5 text-[24px] font-800 md:text-4xl">Race {race.number}</div>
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
          </RaceSwipePane>
          <Link href={`/races/${race.id}`} className="ghost block text-center text-[#ffc94d]">
            Back to detail
          </Link>
        </div>
      </div>
  );
}
