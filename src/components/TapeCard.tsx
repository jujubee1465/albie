"use client";

import { useState } from "react";
import { useApp } from "@/context/AppProviders";
import { Footnote } from "./Chrome";

export function TapeCard({ raceId, number }: { raceId: string; number: number }) {
  const { addLog, withLoad } = useApp();
  const [open, setOpen] = useState(false);
  const [wind, setWind] = useState("");
  const [tack, setTack] = useState("starboard");
  const [puffs, setPuffs] = useState("right");
  const [note, setNote] = useState("");

  return (
    <div className="mt-3.5 rounded-[18px] border border-dashed border-[var(--line)] p-[18px] text-center">
      <div className="mb-3 text-xs font-600 text-[var(--ink-dim)]">
        POST-RACE · R{number} — this is what teaches Albie this venue
      </div>
      {!open ? (
        <button type="button" className="cta" onClick={() => setOpen(true)}>
          + Log 30-Second Debrief
        </button>
      ) : (
        <form
          className="space-y-3 text-left"
          onSubmit={(e) => {
            e.preventDefault();
            void withLoad("Saving log…", async () =>
              addLog({
                raceId,
                raceNumber: number,
                windRange: wind,
                tackPaid: tack as "port" | "starboard" | "square",
                puffs: puffs as "left" | "right" | "mixed" | "unnoticed",
                note,
              }),
            );
            setOpen(false);
          }}
        >
          <label className="block text-xs">
            Wind range you saw
            <input
              className="mt-1 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2"
              value={wind}
              onChange={(e) => setWind(e.target.value)}
              placeholder="8–12 kt"
            />
          </label>
          <label className="block text-xs">
            Which tack paid
            <select
              className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 py-2"
              value={tack}
              onChange={(e) => setTack(e.target.value)}
            >
              <option value="port">Port</option>
              <option value="starboard">Starboard</option>
              <option value="square">Square</option>
            </select>
          </label>
          <label className="block text-xs">
            Puffs
            <select
              className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 py-2"
              value={puffs}
              onChange={(e) => setPuffs(e.target.value)}
            >
              <option value="left">Left</option>
              <option value="right">Right</option>
              <option value="mixed">Mixed</option>
              <option value="unnoticed">Didn’t notice</option>
            </select>
          </label>
          <label className="block text-xs">
            Water surprise (optional)
            <input
              className="mt-1 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <button type="submit" className="cta">
            Submit log
          </button>
        </form>
      )}
      <Footnote />
    </div>
  );
}

export function CalibrationBlock({
  init,
  vsBuoy,
  vsPrior,
  learned,
}: {
  init: string;
  vsBuoy: string;
  vsPrior: string;
  learned: string;
}) {
  return (
    <div className="space-y-2 text-[var(--ink)]">
      <p>{init}</p>
      <p>Vs buoy / METAR: {vsBuoy}</p>
      <p>Vs prior run: {vsPrior}</p>
      <p>Learned from logs: {learned}</p>
      <p className="footnote">Logs stay on this device and change the next forecast build.</p>
    </div>
  );
}
