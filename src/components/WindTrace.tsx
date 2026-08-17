"use client";

import type { Race } from "@/lib/types";
import { parseHm } from "@/lib/engine/math";

type Point = { time: string; kt: number; dir: number; p10: number; p90: number };

export function WindTrace({
  trace,
  races,
}: {
  trace: Point[];
  races: Race[];
}) {
  if (!trace.length) return <p className="text-[var(--ink-dim)]">No hourly trace for this build.</p>;

  const W = 640;
  const H = 250;
  const padL = 36;
  const padR = 16;
  const padT = 22;
  const padB = 52;
  const mins = trace.map((p) => parseHm(p.time));
  const t0 = mins[0];
  const t1 = mins[mins.length - 1] || t0 + 60;
  const span = Math.max(1, t1 - t0);
  const yMax = Math.max(16, ...trace.map((p) => p.p90), 4);
  const x = (m: number) => padL + ((m - t0) / span) * (W - padL - padR);
  const y = (kt: number) => padT + (1 - kt / yMax) * (H - padT - padB);

  const mean = trace.map((p, i) => `${i === 0 ? "M" : "L"} ${x(mins[i]).toFixed(1)} ${y(p.kt).toFixed(1)}`).join(" ");
  const env =
    trace.map((p, i) => `${i === 0 ? "M" : "L"} ${x(mins[i]).toFixed(1)} ${y(p.p90).toFixed(1)}`).join(" ") +
    " " +
    [...trace]
      .reverse()
      .map((p, i) => {
        const idx = trace.length - 1 - i;
        return `L ${x(mins[idx]).toFixed(1)} ${y(p.p10).toFixed(1)}`;
      })
      .join(" ") +
    " Z";

  const ticks = [0, 4, 8, 12, 16].filter((v) => v <= yMax + 0.1);

  return (
    <div>
      <p className="mb-2 text-[11px] font-700 tracking-[0.12em] text-[var(--gold)] uppercase">
        Wind trace — {trace[0].time}–{trace[trace.length - 1].time} PDT
      </p>
      <div className="scrollx overflow-x-auto" style={{ WebkitOverflowScrolling: "touch" }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="block" style={{ minWidth: 620 }}>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="var(--line)" strokeWidth="1" />
              <text x={padL - 6} y={y(v) + 3} fill="var(--gold)" fontSize="10" textAnchor="end">
                {v}
              </text>
            </g>
          ))}
          <text x="8" y={padT - 8} fill="var(--gold)" fontSize="10">
            kt
          </text>
          {races.map((r) => {
            const x0 = x(parseHm(r.start));
            const x1 = x(parseHm(r.end || r.start));
            return (
              <g key={r.id}>
                <rect x={x0} y={padT} width={Math.max(8, x1 - x0)} height={H - padT - padB} fill="rgba(255,201,77,0.16)" />
                <text x={(x0 + x1) / 2} y={padT - 6} fill="var(--gold)" fontSize="11" fontWeight="700" textAnchor="middle">
                  R{r.number}
                </text>
              </g>
            );
          })}
          <path d={env} fill="rgba(255,201,77,0.22)" />
          <path d={mean} fill="none" stroke="#ffc94d" strokeWidth="2.8" strokeLinejoin="round" />
          {trace.map((p, i) => (
            <g key={p.time}>
              <text x={x(mins[i])} y={H - 28} fill="var(--gold)" fontSize="10" textAnchor="middle">
                {p.time}
              </text>
              <text x={x(mins[i])} y={H - 12} fill="var(--ink-dim)" fontSize="10" textAnchor="middle">
                {p.dir}°
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p className="mt-2 text-[12px] italic text-[var(--ink-dim)]">
        Amber line: deterministic model. Shaded envelope: p10–p90 plausible range. Shaded columns: race windows.
        Bottom row: wind direction each hour. Wide block scrolls sideways on a phone.
      </p>
    </div>
  );
}
