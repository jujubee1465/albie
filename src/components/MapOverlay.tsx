"use client";

import { useMemo, useState } from "react";
import { latLonToTile, osmTile, otmTile } from "@/lib/mapTiles";

const Z = 15;
const VISIBLE = 3;
const PAD = 1;
const GRID = VISIBLE + PAD * 2;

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
}: {
  lat: number;
  lon: number;
  flag: string;
  windDeg: number;
  windKt: number;
}) {
  const mosaic = useMemo(() => {
    const t = latLonToTile(lat, lon, Z);
    const originX = t.x - PAD;
    const originY = t.y - PAD;
    const list: { x: number; y: number; key: string }[] = [];
    for (let dy = 0; dy < GRID; dy++) {
      for (let dx = 0; dx < GRID; dx++) {
        list.push({ x: originX + dx, y: originY + dy, key: `${originX + dx}-${originY + dy}` });
      }
    }
    const tilePct = 100 / VISIBLE;
    return {
      list,
      width: `${GRID * tilePct}%`,
      height: `${GRID * tilePct}%`,
      left: `${50 - (PAD + t.fx) * tilePct}%`,
      top: `${50 - (PAD + t.fy) * tilePct}%`,
    };
  }, [lat, lon]);

  return (
    <div>
      <div className="relative mt-2 mb-1 aspect-square w-full overflow-hidden rounded-[14px] bg-[#0a1620]">
        <div
          className="absolute grid"
          style={{
            width: mosaic.width,
            height: mosaic.height,
            left: mosaic.left,
            top: mosaic.top,
            gridTemplateColumns: `repeat(${GRID}, 1fr)`,
            opacity: 0.22,
          }}
        >
          {mosaic.list.map((tile) => (
            <TileImg key={tile.key} z={Z} x={tile.x} y={tile.y} />
          ))}
        </div>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 360 360">
          <circle cx="180" cy="180" r="14" fill="#ff8a1a" fillOpacity="0.18" />
          <circle cx="180" cy="180" r="5.5" fill="#ff8a1a" stroke="#111" strokeWidth="1.4" />
        </svg>
        <div className="absolute top-2.5 left-2.5 max-w-[85%] rounded-lg bg-[var(--gold)] px-2.5 py-1 text-[10.5px] font-700 text-[#111]">
          {flag}
        </div>
        <div className="absolute bottom-2 left-2.5 rounded bg-black/55 px-2 py-0.5 text-[9.5px] text-white/80">
          OpenTopoMap · GPS centered · north up
        </div>
      </div>
      <p className="mt-1 text-[11px] italic text-[var(--ink-dim)]">
        Pin is the race GPS. Map is faded for contrast. Not a survey chart; not for navigation.
      </p>
    </div>
  );
}
