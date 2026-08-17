"use client";

import { useState } from "react";

export function MapOverlay({
  tile,
  caption,
  flag,
  windDeg,
  puffLabel,
}: {
  tile: string;
  caption: string;
  flag: string;
  windDeg: number;
  puffLabel: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative mt-2 mb-1 aspect-square w-full overflow-hidden rounded-[14px] bg-[#0a1620]">
      {!failed && (
        // NOAA public-domain chart tile
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={tile}
          alt="NOAA nautical chart"
          className="absolute inset-0 h-full w-full object-cover brightness-90 saturate-125"
          onError={() => setFailed(true)}
        />
      )}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 240 240">
        <line x1="120" y1="120" x2="120" y2="48" stroke="#f5f4f1" strokeWidth="4" />
        <text x="138" y="56" fill="#f5f4f1" fontSize="12" fontWeight="700">
          Wind {windDeg}°
        </text>
        <line x1="120" y1="48" x2="150" y2="55" stroke="#ffc94d" strokeWidth="3" />
        <text x="163" y="52" fill="#ffc94d" fontSize="12" fontWeight="700">
          {puffLabel}
        </text>
        <line x1="120" y1="120" x2="62" y2="188" stroke="#3fe3a6" strokeWidth="3" />
        <line x1="120" y1="120" x2="140" y2="188" stroke="#5db8ff" strokeWidth="3" />
        <circle cx="120" cy="120" r="4" fill="#f5f4f1" />
      </svg>
      <div className="absolute top-2.5 left-2.5 rounded-lg bg-[var(--gold)] px-2.5 py-1 text-[10.5px] font-700 text-[#111]">
        {flag}
      </div>
      <div className="absolute bottom-2 left-2.5 rounded bg-black/35 px-2 py-0.5 text-[9.5px] text-white/70">
        {failed ? "Chart tile unavailable — ocean fallback" : caption}
      </div>
    </div>
  );
}
