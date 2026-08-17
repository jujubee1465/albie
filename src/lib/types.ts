export type Regime = "Oscillating" | "Persistent" | "Unknown";
export type Tack = "Port" | "Stbd" | "Square";
export type PuffSide = "L" | "R" | "0";

export type Race = {
  id: string;
  number: number;
  start: string;
  warning?: string;
  windKt: number;
  windDeg: number;
  windCardinal: string;
  regime: Regime;
  regimeNote: string;
  tack: Tack;
  tackPct: number;
  tackNote: string;
  puffDeg: number;
  puffSide: PuffSide;
  puffConfidence: "high" | "soft" | "low";
  puffNote: string;
  progression: { time: string; speed: string; dir: string }[];
  range: string;
  end: string;
  tide: string;
  tips: string[];
  logged?: boolean;
};

export type Session = {
  venue: string;
  dateLabel: string;
  model: string;
  firstGun: string;
  focus: { icon: string; text: string }[];
  venueMemory: string;
  calibration: {
    init: string;
    vsBuoy: string;
    vsPrior: string;
    learned: string;
  };
  lat: number;
  lon: number;
  chartCaption: string;
  venueFlag: string;
  races: Race[];
  trace: { time: string; kt: number; dir: number; p10: number; p90: number }[];
};

export type Intake = {
  radiusKm: number;
  vessel: string;
  upwindKt: number;
  floorKt: number;
  firstStart: string;
  endRacing: string;
  raceDurationMin: number;
  raceCount: number;
  betweenMin: number;
  raceDate: string;
  nor: string;
  lat: string;
  lon: string;
  skipped: boolean;
};
