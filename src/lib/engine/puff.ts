import { signedDelta } from "./math";

export type PuffCall = {
  puffDeg: number;
  puffSide: "L" | "R" | "0";
  puffConfidence: "high" | "soft" | "low";
  puffNote: string;
  turning: number;
  shearKt: number;
};

export function puffFromShear(dir10: number, dir100: number, spd10: number, spd100: number, cloudPct: number) {
  const turning = signedDelta(dir10, dir100);
  const shearKt = spd100 - spd10;
  const inverted = shearKt < 0;
  const magShear = Math.abs(shearKt);
  let amp = Math.abs(turning);
  let noteExtra = "";

  if (cloudPct >= 70) {
    amp *= 0.4;
    noteExtra = " High cloud — thermal/puff damped, leaning synoptic.";
  } else if (cloudPct >= 45) {
    amp *= 0.65;
    noteExtra = " Cloud damping the thermal veer.";
  }

  amp = Math.min(20, amp);
  const side: PuffCall["puffSide"] = amp < 3 ? "0" : turning >= 0 ? "R" : "L";
  const puffDeg = side === "0" ? 0 : Math.round(amp);

  let puffConfidence: PuffCall["puffConfidence"] = "low";
  let puffNote: string;
  if (inverted || magShear < 0.2) {
    puffConfidence = "low";
    puffNote =
      amp < 3
        ? "Shear thin/inverted — turning is noise, showing ≈0°."
        : `Low confidence — 100 m vs 10 m shear ${shearKt.toFixed(1)} kt, still showing the lean.`;
  } else if (magShear >= 0.7) {
    puffConfidence = "high";
    puffNote = `High confidence — ${magShear.toFixed(1)} kt shear, 100 m vs 10 m turning ${turning >= 0 ? "+" : ""}${turning.toFixed(0)}°.`;
  } else {
    puffConfidence = "soft";
    puffNote = `Soft lean — shear ${magShear.toFixed(1)} kt (0.2–0.7). Treat as a lean, not a hard call.`;
  }
  puffNote += noteExtra;

  return { puffDeg, puffSide: side, puffConfidence, puffNote, turning, shearKt };
}
