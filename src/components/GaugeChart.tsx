"use client";

type Props = {
  degrees: number;
  side: "L" | "R" | "0";
};

export function GaugeChart({ degrees, side }: Props) {
  const mag = Math.max(-20, Math.min(20, side === "L" ? -Math.abs(degrees) : Math.abs(degrees)));
  const cx = 110;
  const cy = 110;
  const r = 90;

  const point = (v: number) => {
    const theta = (Math.PI / 2) * (1 - v / 20);
    return { x: cx + r * Math.cos(theta), y: cy - r * Math.sin(theta) };
  };

  const end = point(mag);
  const zero = point(0);
  const large = 0;
  const sweep = mag >= 0 ? 1 : 0;
  const fillPath = `M ${zero.x},${zero.y} A ${r} ${r} 0 ${large} ${sweep} ${end.x},${end.y}`;
  const label = side === "0" || Math.abs(degrees) < 0.5 ? "≈0°" : `${degrees > 0 ? "+" : ""}${Math.abs(degrees)}° ${side}`;

  return (
    <div className="card mb-3.5 bg-[radial-gradient(120%_100%_at_50%_0%,rgba(255,201,77,0.12),transparent_60%)] px-5 pb-[18px] pt-6 text-center">
      <div className="mb-1.5 text-[11px] font-700 tracking-[0.15em] text-[var(--ink-dim)] uppercase">
        Puff Bias
      </div>
      <div className="relative mx-auto mt-1.5 w-[220px]">
        <svg viewBox="0 0 220 130" className="block w-full">
          <path
            d="M 20,110 A 90 90 0 0 1 200,110"
            fill="none"
            stroke="currentColor"
            className="text-[var(--line)]"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {Math.abs(mag) >= 0.5 && (
            <>
              <path
                d={fillPath}
                fill="none"
                stroke="var(--gold)"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <circle cx={end.x} cy={end.y} r="7" fill="var(--gold)" />
            </>
          )}
          <text x="20" y="126" fontSize="10" fill="var(--ink-dim)">
            −20°
          </text>
          <text x="110" y="14" fontSize="10" fill="var(--ink-dim)" textAnchor="middle">
            0°
          </text>
          <text x="200" y="126" fontSize="10" fill="var(--ink-dim)" textAnchor="end">
            +20°
          </text>
        </svg>
        <div className="absolute top-[58%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <b className="block text-[40px] leading-none font-800 tracking-tight text-[var(--ink-hi)]">{label}</b>
          <span className="text-xs font-600 text-[var(--ink-dim)]">off mean</span>
        </div>
      </div>
    </div>
  );
}
