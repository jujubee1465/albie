"use client";

import { useMemo, useState } from "react";
import { bearingPoint, latLonToTile, osmTile, otmTile } from "@/lib/mapTiles";

const Z = 15;
const GRID = 3;

function TileImg({ z, x, y }: { z: number; x: number; y: number }) {
  const [src, setSrc] = useState(otmTile(z, x, y));
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      className="h-full w-full object-cover"
      onError={() => setSrc(osmTile(z, x, y))}
    />
  );
}

export function MapOverlay({
  lat,
  lon,
  flag,
  windDeg,
  puffDeg,
  puffSide,
}: {
  lat: number;
  lon: number;
  flag: string;
  windDeg: number;
  puffDeg: number;
  puffSide: "L" | "R" | "0";
}) {
  const { tiles, cx, cy } = useMemo(() => {
    const t = latLonToTile(lat, lon, Z);
    const originX = t.x - 1;
    const originY = t.y - 1;
    const list: { x: number; y: number; key: string }[] = [];
    for (let dy = 0; dy < GRID; dy++) {
      for (let dx = 0; dx < GRID; dx++) {
        list.push({ x: originX + dx, y: originY + dy, key: `${originX + dx}-${originY + dy}` });
      }
    }
    return {
      tiles: list,
      cx: ((1 + t.fx) / GRID) * 240,
      cy: ((1 + t.fy) / GRID) * 240,
    };
  }, [lat, lon]);

  const puffDir = windDeg + (puffSide === "L" ? -puffDeg : puffDeg);
  const wind = bearingPoint(cx, cy, windDeg, 72);
  const puff = bearingPoint(cx, cy, puffDir, 58);
  const swell = bearingPoint(cx, cy, windDeg + 140, 62);
  const chop = bearingPoint(cx, cy, windDeg + 200, 62);
  const puffLabel = puffSide === "0" ? "≈0°" : `+${puffDeg}° ${puffSide}`;

  return (
    <div className="relative mt-2 mb-1 aspect-square w-full overflow-hidden rounded-[14px] bg-[#0a1620]">
      <div
        className="absolute inset-0 grid"
        style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)` }}
      >
        {tiles.map((tile) => (
          <TileImg key={tile.key} z={Z} x={tile.x} y={tile.y} />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-black/20" />
      <svg className="absolute inset-0 h-full w-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" viewBox="0 0 240 240">
        <line x1={cx} y1={cy} x2={wind.x} y2={wind.y} stroke="#f5f4f1" strokeWidth="4" />
        <text x={wind.x + 8} y={wind.y + 4} fill="#f5f4f1" fontSize="11" fontWeight="700">
          Wind {windDeg}°
        </text>
        <line x1={cx} y1={cy} x2={puff.x} y2={puff.y} stroke="#ffc94d" strokeWidth="3" />
        <text x={puff.x + 8} y={puff.y - 4} fill="#ffc94d" fontSize="11" fontWeight="700">
          {puffLabel}
        </text>
        <line x1={cx} y1={cy} x2={swell.x} y2={swell.y} stroke="#3fe3a6" strokeWidth="3" />
        <line x1={cx} y1={cy} x2={chop.x} y2={chop.y} stroke="#5db8ff" strokeWidth="3" />
        <circle cx={cx} cy={cy} r="5" fill="#f5f4f1" stroke="#111" strokeWidth="1" />
      </svg>
      <div className="absolute top-2.5 left-2.5 max-w-[85%] rounded-lg bg-[var(--gold)] px-2.5 py-1 text-[10.5px] font-700 text-[#111]">
        {flag}
      </div>
      <div className="absolute bottom-2 left-2.5 rounded bg-black/55 px-2 py-0.5 text-[9.5px] text-white/80">
        OpenTopoMap · Cabrillo / San Pedro Bay · north up
      </div>
    </div>
  );
}
