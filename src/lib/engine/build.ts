import type { Intake, Race, Session } from "../types";
import { SESSION as SEED } from "../seed";
import { catalinaEddy } from "./eddy";
import { applyLogs, type VenueLog } from "./logs";
import { cardinal, fmtHm, lerp, lerpAngle, parseHm, signedDelta } from "./math";
import { puffFromShear } from "./puff";
import { fetchWeather, type HourPoint } from "./weather";

function wallMins(iso: string) {
  const tm = iso.includes("T") ? iso.split("T")[1] : iso;
  const [h, m] = tm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function hourAt(hours: HourPoint[], mins: number) {
  if (!hours.length) return null;
  let lo = 0;
  for (let i = 0; i < hours.length; i++) {
    if (wallMins(hours[i].time) <= mins) lo = i;
  }
  const a = hours[lo];
  const b = hours[Math.min(lo + 1, hours.length - 1)];
  const ta = wallMins(a.time);
  const tb = wallMins(b.time);
  const t = tb === ta ? 0 : (mins - ta) / (tb - ta);
  return {
    spd10: lerp(a.spd10, b.spd10, t),
    dir10: lerpAngle(a.dir10, b.dir10, t),
    spd100: lerp(a.spd100, b.spd100, t),
    dir100: lerpAngle(a.dir100, b.dir100, t),
    cloud: lerp(a.cloud, b.cloud, t),
    pressure: lerp(a.pressure, b.pressure, t),
    p10: a.p10 != null && b.p10 != null ? lerp(a.p10, b.p10, t) : undefined,
    p90: a.p90 != null && b.p90 != null ? lerp(a.p90, b.p90, t) : undefined,
  };
}

function regimeFromShift(shift: number): Race["regime"] {
  const mag = Math.abs(shift);
  if (mag < 3) return "Unknown";
  if (mag >= 5) return "Persistent";
  return "Oscillating";
}

export async function buildForecast(intake: Intake, logs: VenueLog[], prior?: Session | null): Promise<Session> {
  const lat = Number(intake.lat) || SEED.lat;
  const lon = Number(intake.lon) || SEED.lon;
  const date = intake.raceDate || new Date().toISOString().slice(0, 10);
  const wx = await fetchWeather(lat, lon, date);

  if (!wx.hours.length) {
    return {
      ...SEED,
      lat,
      lon,
      model: "Engine fetch failed — showing seeded Cabrillo",
      calibration: {
        init: "No model hours returned",
        vsBuoy: wx.buoy.text,
        vsPrior: "n/a",
        learned: "Retry pull-to-refresh",
      },
    };
  }

  const racingHours = wx.hours.filter((h) => {
    const hh = Number((h.time.split("T")[1] || "00").slice(0, 2));
    return hh >= 10 && hh <= 18;
  });
  const afternoonCloud = wx.hours
    .filter((h) => Number((h.time.split("T")[1] || "00").slice(0, 2)) >= 13)
    .map((h) => h.cloud);
  const eddy = catalinaEddy({
    lat,
    lon,
    venueP: racingHours.map((h) => h.pressure),
    conceptionP: wx.conceptionP,
    diegoP: wx.diegoP,
    cloudAfternoon: afternoonCloud,
  });

  const count = Math.max(1, Math.min(15, intake.raceCount || 3));
  const duration = intake.raceDurationMin || 45;
  const gap = intake.betweenMin || 15;
  let cursor = parseHm(intake.firstStart || "14:00");

  const races: Race[] = [];
  for (let i = 0; i < count; i++) {
    const start = cursor;
    const end = start + duration;
    const gun = hourAt(wx.hours, start);
    const late = hourAt(wx.hours, end);
    if (!gun) break;
    const shift = late ? signedDelta(gun.dir10, late.dir10) : 0;
    const spdDelta = late ? late.spd10 - gun.spd10 : 0;
    let puff = puffFromShear(gun.dir10, gun.dir100, gun.spd10, gun.spd100, gun.cloud);
    if (eddy.flagged) {
      puff = {
        ...puff,
        puffConfidence: puff.puffConfidence === "high" ? "soft" : puff.puffConfidence,
        puffNote: `${puff.puffNote} Eddy day — shear proxy understates puffiness; don't trust a clean right-veer.`,
      };
    }

    const steps: { time: string; speed: string; dir: string }[] = [];
    for (let m = start; m <= end; m += 30) {
      const p = hourAt(wx.hours, m);
      if (!p) continue;
      steps.push({ time: fmtHm(m), speed: `${p.spd10.toFixed(1)} kt`, dir: `${Math.round(p.dir10)}°` });
    }
    if (steps.at(-1)?.time !== fmtHm(end)) {
      const p = hourAt(wx.hours, end);
      if (p) steps.push({ time: fmtHm(end), speed: `${p.spd10.toFixed(1)} kt`, dir: `${Math.round(p.dir10)}°` });
    }

    const band = racingHours.length
      ? racingHours.map((h) => h.spd10).sort((a, b) => a - b)
      : [gun.spd10];
    const p10 = band[Math.floor((band.length - 1) * 0.1)];
    const p90 = band[Math.floor((band.length - 1) * 0.9)];

    const regime = regimeFromShift(shift);
    let tack: Race["tack"] = "Square";
    let tackPct = 50;
    if (shift > 3) {
      tack = "Stbd";
      tackPct = Math.min(70, 50 + Math.round(shift));
    } else if (shift < -3) {
      tack = "Port";
      tackPct = Math.min(70, 50 + Math.round(-shift));
    }
    if (puff.puffSide === "R" && tack !== "Port") {
      tack = "Stbd";
      tackPct = Math.max(tackPct, 54);
    }
    if (puff.puffSide === "L" && tack !== "Stbd") {
      tack = "Port";
      tackPct = Math.max(tackPct, 54);
    }

    const trend =
      `${shift >= 0 ? "Veering" : "Backing"} ${Math.abs(shift).toFixed(0)}° · ${spdDelta >= 0 ? "building" : "easing"} ${Math.abs(spdDelta).toFixed(1)} kt.`;

    const disagree =
      Math.sign(shift) !== 0 && Math.sign(puff.turning) !== 0 && Math.sign(shift) !== Math.sign(puff.turning)
        ? " Progression shift and shear-turning disagree — showing both."
        : "";

    races.push({
      id: String(i + 1),
      number: i + 1,
      start: fmtHm(start),
      warning: fmtHm(start - 5),
      windKt: Number(gun.spd10.toFixed(1)),
      windDeg: Math.round(gun.dir10),
      windCardinal: cardinal(gun.dir10),
      regime,
      regimeNote: `${trend} ${regime === "Persistent" ? "Get to the lifted side early." : "Pattern still locking in."}${disagree}`,
      tack,
      tackPct,
      tackNote:
        tack === "Square"
          ? "No clear lean off the gun."
          : tack === "Stbd"
            ? "Right/veer side — start toward the boat end if the line is square."
            : "Left/back side — pin if the line is square.",
      puffDeg: puff.puffDeg,
      puffSide: puff.puffSide,
      puffConfidence: puff.puffConfidence,
      puffNote: puff.puffNote,
      progression: steps,
      range: `Range p10–p90 (session hours): ${p10.toFixed(1)}–${p90.toFixed(1)} kt`,
      end: fmtHm(end),
      tide: wx.tide,
      tips: [
        `${puff.puffSide === "0" ? "Puffs ~flat." : `Puffs ${puff.puffSide} ${puff.puffDeg}° from 100 m vs 10 m.`} ${puff.puffConfidence} confidence.`,
        trend + disagree,
        eddy.flagged ? eddy.note : "Sail the headed tack first if the persistent shift is on.",
      ],
    });
    cursor = end + gap;
  }

  const applied = applyLogs(races, logs.filter((l) => l.venueKey === `${lat.toFixed(3)},${lon.toFixed(3)}`));

  const gun0 = applied.races[0];
  let vsBuoy = wx.buoy.text;
  if (wx.buoy.ok && gun0 && wx.buoy.spd != null) {
    const dspd = wx.buoy.spd - gun0.windKt;
    const ddir = wx.buoy.dir != null ? signedDelta(gun0.windDeg, wx.buoy.dir) : 0;
    vsBuoy = `${wx.buoy.text} vs model gun ${dspd >= 0 ? "+" : ""}${dspd.toFixed(1)} kt, dir ${ddir >= 0 ? "+" : ""}${ddir.toFixed(0)}°.`;
  }
  if (wx.nws.ok) vsBuoy += ` NWS: ${wx.nws.wind}`;

  let vsPrior = "First engine pull this session.";
  if (prior?.races[0] && gun0) {
    const ds = gun0.windKt - prior.races[0].windKt;
    const dd = signedDelta(prior.races[0].windDeg, gun0.windDeg);
    vsPrior =
      Math.abs(ds) < 0.3 && Math.abs(dd) < 3
        ? `No meaningful revision vs prior pull (${prior.model}).`
        : `Revised ${ds >= 0 ? "+" : ""}${ds.toFixed(1)} kt / ${dd >= 0 ? "+" : ""}${dd.toFixed(0)}° vs prior pull.`;
  }

  const speeds = applied.races.map((r) => r.windKt);
  const focus = [
    {
      icon: "↗",
      text: applied.races.length
        ? `<b>${Math.min(...speeds).toFixed(0)}→${Math.max(...speeds).toFixed(0)}kt</b> across the programme, ${gun0?.windCardinal ?? ""}`
        : "No race hours in the model pull",
    },
    { icon: "≈", text: wx.tide },
  ];
  if (eddy.flagged) focus.unshift({ icon: "⚑", text: eddy.note });
  else if (eddy.soCal) focus.push({ icon: "✓", text: eddy.note });

  const dateLabel = new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });

  return {
    venue: SEED.venue,
    dateLabel,
    model: `${wx.source}, 10 m vs 100 m shear`,
    firstGun: `${intake.firstStart || "14:00"} PDT`,
    focus,
    venueMemory: applied.venueMemory,
    calibration: {
      init: `${wx.source} · built ${new Date().toISOString().slice(11, 16)}Z`,
      vsBuoy,
      vsPrior,
      learned: applied.learned,
    },
    lat,
    lon,
    chartCaption: SEED.chartCaption,
    venueFlag: eddy.flagged ? "⚑ Eddy — don't trust a clean right-hand day" : SEED.venueFlag,
    races: applied.races,
    trace: wx.hours
      .filter((h) => {
        const hh = Number((h.time.split("T")[1] || "00").slice(0, 2));
        return hh >= 10 && hh <= 16;
      })
      .map((h) => ({
        time: (h.time.split("T")[1] || h.time).slice(0, 5),
        kt: Number(h.spd10.toFixed(1)),
        dir: Math.round(h.dir10),
        p10: Number((h.p10 ?? h.spd10 * 0.78).toFixed(1)),
        p90: Number((h.p90 ?? h.spd10 * 1.22).toFixed(1)),
      })),
  };
}
