import { isSoCal } from "./math";

const CONCEPTION = { lat: 34.448, lon: -120.471 };
const SAN_DIEGO = { lat: 32.715, lon: -117.161 };

export { CONCEPTION, SAN_DIEGO };

export type EddyFlag = {
  soCal: boolean;
  flagged: boolean;
  pressureTrough: boolean;
  cloudStuck: boolean;
  note: string;
};

export function catalinaEddy(opts: {
  lat: number;
  lon: number;
  venueP: number[];
  conceptionP: number[];
  diegoP: number[];
  cloudAfternoon: number[];
}): EddyFlag {
  const soCal = isSoCal(opts.lat, opts.lon);
  if (!soCal) {
    return {
      soCal: false,
      flagged: false,
      pressureTrough: false,
      cloudStuck: false,
      note: "Eddy check skipped — venue is outside the Southern California Bight.",
    };
  }

  const n = Math.min(opts.venueP.length, opts.conceptionP.length, opts.diegoP.length);
  let troughHits = 0;
  for (let i = 0; i < n; i++) {
    const v = opts.venueP[i];
    if (v < opts.conceptionP[i] && v < opts.diegoP[i]) troughHits++;
  }
  const pressureTrough = n > 0 && troughHits / n >= 0.6;
  const cloudMean = opts.cloudAfternoon.length
    ? opts.cloudAfternoon.reduce((a, b) => a + b, 0) / opts.cloudAfternoon.length
    : 0;
  const cloudStuck = cloudMean >= 42;

  if (pressureTrough && cloudStuck) {
    return {
      soCal: true,
      flagged: true,
      pressureTrough: true,
      cloudStuck: true,
      note: "Catalina eddy flagged — local pressure min + cloud not burning off. Weight southerly, not the default right-veer. Expect puffy/shifty; shear proxy understates puffiness.",
    };
  }
  if (pressureTrough && !cloudStuck) {
    return {
      soCal: true,
      flagged: false,
      pressureTrough: true,
      cloudStuck: false,
      note: "Pressure trough present, cloud clears normally — not flagged.",
    };
  }
  if (!pressureTrough && cloudStuck) {
    return {
      soCal: true,
      flagged: false,
      pressureTrough: false,
      cloudStuck: true,
      note: "Cloud stays up, no Bight pressure min — not flagged.",
    };
  }
  return {
    soCal: true,
    flagged: false,
    pressureTrough: false,
    cloudStuck: false,
    note: "Catalina eddy checked, not flagged.",
  };
}
