import { wrap360 } from "./math";

const MS_TO_KT = 1.943844;

type WBPoint = {
  time?: string;
  initialization_time?: string;
  wind_speed_10m?: number;
  wind_speed_100m?: number;
  wind_u_10m?: number;
  wind_v_10m?: number;
  wind_u_100m?: number;
  wind_v_100m?: number;
  pressure_msl?: number;
  total_cloud_cover?: number;
  distribution?: { p10?: number; p90?: number; mean?: number };
};

export type WbHour = {
  time: string;
  spd10: number;
  dir10: number;
  spd100: number;
  dir100: number;
  cloud: number;
  pressure: number;
  p10?: number;
  p90?: number;
  init?: string;
};

function auth() {
  const key = process.env.WB_API_KEY?.trim();
  if (!key) return null;
  return { Authorization: `Bearer ${key}` };
}

function uvToFromDeg(u: number, v: number) {
  return wrap360((Math.atan2(-u, -v) * 180) / Math.PI);
}

function toLaIso(utc: string) {
  const d = new Date(utc);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}:00`;
}

function asKt(ms: number | undefined) {
  if (ms == null || Number.isNaN(ms)) return 0;
  return ms * MS_TO_KT;
}

function cloudPct(v: number | undefined) {
  if (v == null) return 0;
  return v <= 1.5 ? v * 100 : v;
}

function laRange(date: string) {
  const start = new Date(`${date}T00:00:00-07:00`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return {
    min: start.toISOString().replace(".000Z", "Z"),
    max: end.toISOString().replace(".000Z", "Z"),
  };
}

async function wbGet(path: string, params: Record<string, string>) {
  const headers = auth();
  if (!headers) throw new Error("WB_API_KEY missing");
  const q = new URLSearchParams(params);
  const url = `https://api.windbornesystems.com${path}?${q}`;
  const res = await fetch(url, { headers, cache: "no-store" });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`WindBorne ${res.status} ${path} ${body.slice(0, 180)}`);
  }
  return res.json() as Promise<{ forecasts?: WBPoint[][] }>;
}

function series(json: { forecasts?: WBPoint[][] }, index = 0): WBPoint[] {
  return json.forecasts?.[index] ?? [];
}

function toHour(p: WBPoint): WbHour | null {
  if (!p.time) return null;
  const dir10 =
    p.wind_u_10m != null && p.wind_v_10m != null ? uvToFromDeg(p.wind_u_10m, p.wind_v_10m) : 0;
  const dir100 =
    p.wind_u_100m != null && p.wind_v_100m != null ? uvToFromDeg(p.wind_u_100m, p.wind_v_100m) : dir10;
  return {
    time: toLaIso(p.time),
    spd10: asKt(p.wind_speed_10m),
    dir10,
    spd100: asKt(p.wind_speed_100m) || asKt(p.wind_speed_10m),
    dir100,
    cloud: cloudPct(p.total_cloud_cover),
    pressure: p.pressure_msl ?? 0,
    p10: p.distribution?.p10 != null ? asKt(p.distribution.p10) : undefined,
    p90: p.distribution?.p90 != null ? asKt(p.distribution.p90) : undefined,
    init: p.initialization_time,
  };
}

export async function fetchWindborne(lat: number, lon: number, date: string) {
  const { min, max } = laRange(date);
  const coords = `${lat},${lon}`;
  const bight = `${lat},${lon};34.448,-120.471;32.715,-117.161`;
  const window = { min_forecast_time: min, max_forecast_time: max };

  const [hiRes, coarse, cloud, dist, pressure] = await Promise.all([
    wbGet("/forecasts/v1/wm-6-3km/point_forecast/interpolated", {
      coordinates: coords,
      ...window,
    }).catch(() => ({ forecasts: [] as WBPoint[][] })),
    wbGet("/forecasts/v1/wm-6/point_forecast/interpolated", {
      coordinates: coords,
      ...window,
    }),
    wbGet("/forecasts/v1/wm-6/point_forecast/interpolated", {
      coordinates: coords,
      variable: "total_cloud_cover",
      ...window,
    }).catch(() => ({ forecasts: [] as WBPoint[][] })),
    wbGet("/forecasts/v1/wm-6/point_forecast/interpolated", {
      coordinates: coords,
      variable: "wind_speed_10m",
      include_distribution: "true",
      ...window,
    }).catch(() => ({ forecasts: [] as WBPoint[][] })),
    wbGet("/forecasts/v1/wm-6/point_forecast/interpolated", {
      coordinates: bight,
      variable: "pressure_msl",
      ...window,
    }).catch(() => ({ forecasts: [] as WBPoint[][] })),
  ]);

  const base = series(hiRes).length ? series(hiRes) : series(coarse);
  const coarseByTime = new Map(series(coarse).map((p) => [p.time, p]));
  const cloudByTime = new Map(series(cloud).map((p) => [p.time, p]));
  const distByTime = new Map(series(dist).map((p) => [p.time, p]));

  const hours: WbHour[] = [];
  for (const p of base) {
    const c = coarseByTime.get(p.time);
    const merged: WBPoint = {
      ...c,
      ...p,
      wind_speed_100m: p.wind_speed_100m ?? c?.wind_speed_100m,
      wind_u_100m: p.wind_u_100m ?? c?.wind_u_100m,
      wind_v_100m: p.wind_v_100m ?? c?.wind_v_100m,
      pressure_msl: p.pressure_msl ?? c?.pressure_msl,
      total_cloud_cover: cloudByTime.get(p.time)?.total_cloud_cover ?? c?.total_cloud_cover,
      distribution: distByTime.get(p.time)?.distribution,
    };
    const hour = toHour(merged);
    if (hour) hours.push(hour);
  }

  const conceptionP = (pressure.forecasts?.[1] ?? []).map((p) => p.pressure_msl ?? 0);
  const diegoP = (pressure.forecasts?.[2] ?? []).map((p) => p.pressure_msl ?? 0);
  const init = hours.find((h) => h.init)?.init ?? "latest";

  if (!hours.length) throw new Error("WindBorne returned no hours");

  return {
    hours,
    conceptionP,
    diegoP,
    source: `WeatherMesh ${series(hiRes).length ? "wm-6-3km" : "wm-6"} init ${init}`,
  };
}
