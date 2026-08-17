import type { Race } from "../types";

export type VenueLog = {
  at: string;
  venueKey: string;
  raceId: string;
  raceNumber: number;
  windRange: string;
  tackPaid: "port" | "starboard" | "square";
  puffs: "left" | "right" | "mixed" | "unnoticed";
  note: string;
};

export function venueKey(lat: number, lon: number) {
  return `${lat.toFixed(3)},${lon.toFixed(3)}`;
}

export function applyLogs(races: Race[], logs: VenueLog[]) {
  if (!logs.length) {
    return {
      races,
      venueMemory: "No logs at this venue yet — first-principles puff/tack.",
      learned: "No venue log yet. Shear ≥ 0.7 kt is the default hard-lean threshold.",
    };
  }

  const puffVotes = logs.filter((l) => l.puffs === "left" || l.puffs === "right");
  const right = puffVotes.filter((l) => l.puffs === "right").length;
  const left = puffVotes.filter((l) => l.puffs === "left").length;
  const tackVotes = logs.filter((l) => l.tackPaid !== "square");
  const stbd = tackVotes.filter((l) => l.tackPaid === "starboard").length;
  const port = tackVotes.filter((l) => l.tackPaid === "port").length;

  const next = races.map((race) => {
    const copy = { ...race };
    if (right > left && right >= 1 && copy.puffSide !== "R") {
      copy.puffSide = "R";
      copy.puffDeg = Math.max(copy.puffDeg, 4);
      copy.puffNote = `${copy.puffNote} Venue log override: puffs paid right here.`;
    } else if (left > right && left >= 1 && copy.puffSide !== "L") {
      copy.puffSide = "L";
      copy.puffDeg = Math.max(copy.puffDeg, 4);
      copy.puffNote = `${copy.puffNote} Venue log override: puffs paid left here.`;
    }
    if (stbd > port && stbd >= 1) {
      copy.tack = "Stbd";
      copy.tackPct = Math.min(70, Math.max(copy.tackPct, 54) + 3);
      copy.tackNote = `${copy.tackNote} Log: starboard has been paying at this venue.`;
    } else if (port > stbd && port >= 1) {
      copy.tack = "Port";
      copy.tackPct = Math.min(70, Math.max(copy.tackPct, 54) + 3);
      copy.tackNote = `${copy.tackNote} Log: port has been paying at this venue.`;
    }
    return copy;
  });

  const last = logs[logs.length - 1];
  const puffBit = last.puffs === "unnoticed" ? "puffs mixed/unseen" : `puffs ${last.puffs}`;
  return {
    races: next,
    venueMemory: `Last log R${last.raceNumber}: ${last.tackPaid} paid, ${puffBit}. Applied to this build.`,
    learned: `n=${logs.length} at this pin. ${right >= left ? "Right-puff" : "Left-puff"} lean from logs; shear ≥ 0.7 kt still the physics hard-lean rule.`,
  };
}
