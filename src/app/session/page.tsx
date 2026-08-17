"use client";

import { ForecastHeader, Footnote, Shell } from "@/components/Chrome";
import { PullRefresh } from "@/components/PullRefresh";
import { RaceCard } from "@/components/RaceCard";
import { useApp } from "@/context/AppProviders";

export default function SessionPage() {
  const { session } = useApp();
  return (
    <PullRefresh>
      <Shell>
        <ForecastHeader />
        <p className="mb-2 text-[12px] text-[var(--ink-dim)]">Swipe up or down a long way, then hold to update</p>
        <p className="mb-4 text-[13px] text-[var(--ink-dim)]">
          {session.venue} · <b className="text-[var(--ink-hi)]">{session.dateLabel}</b> · {session.model}
        </p>
        <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
          <div>
            <div className="card mb-4 p-5">
              <div className="mb-2.5 text-[11px] font-700 tracking-[0.15em] text-[var(--gold)] uppercase">Focus</div>
              {session.focus.map((f) => (
                <div key={f.text} className="mt-2 flex gap-2.5 text-[14.5px] text-[var(--ink)]">
                  <span className="mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[7px] bg-[rgba(255,201,77,0.16)] text-xs text-[var(--gold)]">
                    {f.icon}
                  </span>
                  <span dangerouslySetInnerHTML={{ __html: f.text }} />
                </div>
              ))}
              <p className="mt-3 text-sm text-[var(--ink-dim)]">{session.venueMemory}</p>
            </div>
          </div>
          <div>
            {session.races.map((r) => (
              <RaceCard key={r.id} race={r} />
            ))}
          </div>
        </div>
        <Footnote />
      </Shell>
    </PullRefresh>
  );
}
