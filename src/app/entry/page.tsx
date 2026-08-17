"use client";

import { useRouter } from "next/navigation";
import { ForecastHeader, Shell } from "@/components/Chrome";
import { PullRefresh } from "@/components/PullRefresh";
import { SESSION } from "@/lib/seed";
import { useApp } from "@/context/AppProviders";

export default function EntryPage() {
  const router = useRouter();
  const { withLoad, intake } = useApp();
  const venue = intake?.skipped === false && intake.lat ? SESSION.venue : SESSION.venue;

  return (
    <PullRefresh>
      <Shell>
        <ForecastHeader />
        <h1 className="text-[38px] leading-[1.08] font-800 tracking-tight md:text-6xl">
          {venue.split(" ").slice(0, 1)}
          <br />
          {venue.split(" ").slice(1).join(" ")}
        </h1>
        <p className="mt-3.5 mb-11 text-[15px] text-[var(--ink-dim)]">
          {SESSION.dateLabel} · {SESSION.races.length} races · first gun {SESSION.firstGun}
        </p>
        <button
          type="button"
          className="cta"
          onClick={() => void withLoad("Opening forecast…", () => router.push("/session"))}
        >
          Open Forecast →
        </button>
      </Shell>
    </PullRefresh>
  );
}
