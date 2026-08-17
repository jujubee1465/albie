"use client";

import { useMemo, useState } from "react";
import { bearingPoint, latLonToTile, osmTile, otmTile } from "@/lib/mapTiles";

const Z = 15;
const GRID = 3;
const CX = 180;
const CY = 188;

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

function incoming(
  deg: number,
  r0: number,
  r1: number,
) {
  const a = bearingPoint(CX, CY, deg, r1);
  const b = bearingPoint(CX, CY, deg, r0);
  return { ...a, tx: b.x, ty: b.y };
}

function labelPoint(deg: number, r: number, nudge = 0) {
  return bearingPoint(CX, CY, deg + nudge, r);
}

export function MapOverlay({
  lat,
  lon,
  flag,
  windDeg,
  windKt,
}: {
  lat: number;
  lon: number;
  flag: string;
  windDeg: number;
  windKt: number;
}) {
  const tiles = useMemo(() => {
    const t = latLonToTile(lat, lon, Z);
    const originX = t.x - 1;
    const originY = t.y - 1;
    const list: { x: number; y: number; key: string }[] = [];
    for (let dy = 0; dy < GRID; dy++) {
      for (let dx = 0; dx < GRID; dx++) {
        list.push({ x: originX + dx, y: originY + dy, key: `${originX + dx}-${originY + dy}` });
      }
    }
    return list;
  }, [lat, lon]);

  const windFrom = windDeg;
  const newChop = windDeg - 1;
  const oldChop = windDeg + 13;
  const swell = 198;
  const w = incoming(windFrom, 28, 118);
  const nc = incoming(newChop, 28, 102);
  const oc = incoming(oldChop, 28, 102);
  const sw = incoming(swell, 28, 110);
  const wLab = labelPoint(windFrom, 138);
  const ncLab = labelPoint(newChop, 122, 8);
  const ocLab = labelPoint(oldChop, 122, -8);
  const swLab = labelPoint(swell, 132);

  return (
    <div>
      <div className="relative mt-2 mb-1 aspect-square w-full overflow-hidden rounded-[14px] bg-[#0a1620]">
        <div
          className="absolute inset-0 grid"
          style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)`, opacity: 0.22 }}
        >
          {tiles.map((tile) => (
            <TileImg key={tile.key} z={Z} x={tile.x} y={tile.y} />
          ))}
        </div>
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 360 360"
        >
          <defs>
            <marker id="ah-wind" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#ff8a1a" />
            </marker>
            <marker id="ah-swell" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#3fe3a6" />
            </marker>
            <marker id="ah-new" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#7ecbff" />
            </marker>
            <marker id="ah-old" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#c9a0ff" />
            </marker>
          </defs>

          <circle cx={CX} cy={CY} r="58" fill="none" stroke="#d2b48c" strokeWidth="1.1" />
          <circle cx={CX} cy={CY} r="92" fill="none" stroke="#d2b48c" strokeWidth="1.1" />
          <circle cx={CX} cy={CY} r="126" fill="none" stroke="#d2b48c" strokeWidth="1.1" />
          <circle cx={CX} cy={CY} r="152" fill="none" stroke="#d2b48c" strokeWidth="1.2" />
          <text x={CX} y="28" textAnchor="middle" fill="#d2b48c" fontSize="13" fontWeight="700">N</text>
          <text x="338" y={CY + 4} textAnchor="middle" fill="#d2b48c" fontSize="13" fontWeight="700">E</text>
          <text x={CX} y="350" textAnchor="middle" fill="#d2b48c" fontSize="13" fontWeight="700">S</text>
          <text x="22" y={CY + 4} textAnchor="middle" fill="#d2b48c" fontSize="13" fontWeight="700">W</text>

          {/* Pt Fermin headland — NW contours */}
          <path d="M 48,150 C 55,95 95,48 148,58" fill="none" stroke="#d2b48c" strokeWidth="2.2" />
          <path d="M 58,155 C 64,108 100,62 145,70" fill="none" stroke="#d2b48c" strokeWidth="1.4" />
          <path d="M 70,158 C 76,118 104,78 142,84" fill="none" stroke="#d2b48c" strokeWidth="1.2" />
          <text x="62" y="78" fill="#d2b48c" fontSize="9" fontWeight="700">PT FERMIN</text>

          {/* Cabrillo Beach & breakwater + Angels Gate */}
          <line x1="168" y1="78" x2="228" y2="86" stroke="#d2b48c" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="252" y1="90" x2="328" y2="102" stroke="#d2b48c" strokeWidth="3.2" strokeLinecap="round" />
          <text x="175" y="68" fill="#d2b48c" fontSize="8" fontWeight="700">CABRILLO BCH &amp; BREAKWATER</text>
          <text x="228" y="108" fill="#d2b48c" fontSize="8" fontWeight="700">ANGELS GATE</text>

          <text x="48" y="300" fill="#d2b48c" fontSize="9" fontWeight="700">OPEN WATER / SW</text>

          <line x1={w.x} y1={w.y} x2={w.tx} y2={w.ty} stroke="#ff8a1a" strokeWidth="3.2" markerEnd="url(#ah-wind)" />
          <line x1={nc.x} y1={nc.y} x2={nc.tx} y2={nc.ty} stroke="#7ecbff" strokeWidth="2.6" markerEnd="url(#ah-new)" />
          <line
            x1={oc.x}
            y1={oc.y}
            x2={oc.tx}
            y2={oc.ty}
            stroke="#c9a0ff"
            strokeWidth="2.4"
            strokeDasharray="6 5"
            markerEnd="url(#ah-old)"
          />
          <line x1={sw.x} y1={sw.y} x2={sw.tx} y2={sw.ty} stroke="#3fe3a6" strokeWidth="2.8" markerEnd="url(#ah-swell)" />

          <text x={wLab.x} y={wLab.y} fill="#ff8a1a" fontSize="9" fontWeight="700" textAnchor="middle">
            WIND {windFrom}° {windKt.toFixed(0)}KT
          </text>
          <text x={ncLab.x} y={ncLab.y} fill="#7ecbff" fontSize="8" fontWeight="700" textAnchor="middle">
            NEW CHOP {newChop}°
          </text>
          <text x={ocLab.x} y={ocLab.y} fill="#c9a0ff" fontSize="8" fontWeight="700" textAnchor="middle">
            OLD CHOP {oldChop}°
          </text>
          <text x={swLab.x} y={swLab.y} fill="#3fe3a6" fontSize="8" fontWeight="700" textAnchor="middle">
            SWELL {swell}°
          </text>

          <circle cx={CX} cy={CY} r="5" fill="#ff8a1a" />
          <text x={CX + 10} y={CY - 8} fill="#ff8a1a" fontSize="8" fontWeight="700">RACE AREA</text>
        </svg>
        <div className="absolute top-2.5 left-2.5 max-w-[85%] rounded-lg bg-[var(--gold)] px-2.5 py-1 text-[10.5px] font-700 text-[#111]">
          {flag}
        </div>
        <div className="absolute bottom-2 left-2.5 rounded bg-black/55 px-2 py-0.5 text-[9.5px] text-white/80">
          OpenTopoMap at 22% under full schematic · north up
        </div>
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-[var(--ink)]">
        <span style={{ color: "#ff8a1a" }}>■ WIND (true, from)</span>
        {"  "}
        <span style={{ color: "#3fe3a6" }}>■ SWELL (ground, from)</span>
        {"  "}
        <span style={{ color: "#7ecbff" }}>■ NEW CHOP (building)</span>
        {"  "}
        <span style={{ color: "#c9a0ff" }}>— — OLD CHOP (fading, dashed)</span>
      </p>
      <p className="mt-1 text-[11px] italic text-[var(--ink-dim)]">
        North-up venue SCHEMATIC for spatial reference only — headland, breakwater and gate positions are approximate.
        Not a survey chart; not for navigation. Map is faded so the diagram stays fully readable.
      </p>
    </div>
  );
}
