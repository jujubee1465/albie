"use client";

import Link from "next/link";
import { ForecastHeader, Shell } from "@/components/Chrome";
import { PullRefresh } from "@/components/PullRefresh";
import { useApp } from "@/context/AppProviders";

export default function EntryPage() {
  const { session } = useApp();
  const venue = session.venue;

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
          {session.dateLabel} · {session.races.length} races · first gun {session.firstGun}
        </p>
        <Link href="/session" className="cta block text-center no-underline">
          Open Forecast →
        </Link>
      </Shell>
    </PullRefresh>
  );
}
