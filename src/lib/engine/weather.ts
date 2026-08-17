import { CONCEPTION, SAN_DIEGO } from "./eddy";
import { fetchWindborne } from "./windborne";

export type HourPoint = {
  time: string;
  spd10: number;
  dir10: number;
  spd100: number;
  dir100: number;
  cloud: number;
  pressure: number;
  p10?: number;
  p90?: number;
};

export type WeatherBundle = {
  hours: HourPoint[];
  conceptionP: number[];
  diegoP: number[];
  source: string;
  nws: { wind: string; seas: string; ok: boolean };
  buoy: { text: string; spd?: number; dir?: number; ok: boolean };
  tide: string;
};

async function getJson(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, cache: "no-store" });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

function parseHours(json: {
  hourly?: {
    time: string[];
    wind_speed_10m?: (number | null)[];
    wind_direction_10m?: (number | null)[];
    wind_speed_100m?: (number | null)[];
    wind_direction_100m?: (number | null)[];
    cloud_cover?: (number | null)[];
    pressure_msl?: (number | null)[];
    surface_pressure?: (number | null)[];
  };
}): HourPoint[] {
  const h = json.hourly;
  if (!h?.time) return [];
  return h.time.map((time, i) => ({
    time,
    spd10: h.wind_speed_10m?.[i] ?? 0,
    dir10: h.wind_direction_10m?.[i] ?? 0,
    spd100: h.wind_speed_100m?.[i] ?? h.wind_speed_10m?.[i] ?? 0,
    dir100: h.wind_direction_100m?.[i] ?? h.wind_direction_10m?.[i] ?? 0,
    cloud: h.cloud_cover?.[i] ?? 0,
    pressure: h.pressure_msl?.[i] ?? h.surface_pressure?.[i] ?? 0,
  }));
}

async function openMeteo(lat: number, lon: number, date: string, past: boolean) {
  const vars = "wind_speed_10m,wind_direction_10m,wind_speed_100m,wind_direction_100m,cloud_cover,pressure_msl,surface_pressure";
  const base = past ? "https://archive-api.open-meteo.com/v1/archive" : "https://api.open-meteo.com/v1/forecast";
  const url = `${base}?latitude=${lat}&longitude=${lon}&start_date=${date}&end_date=${date}&hourly=${vars}&wind_speed_unit=kn&timezone=America/Los_Angeles`;
  return parseHours(await getJson(url));
}

async function nws(lat: number, lon: number) {
  try {
    const headers = { "User-Agent": "Albie/1.0 (race tactics; github.com/jujubee1465/albie)", Accept: "application/geo+json" };
    const pts = await getJson(`https://api.weather.gov/points/${lat},${lon}`, { headers });
    const forecastUrl = pts.properties?.forecast as string | undefined;
    if (!forecastUrl) return { wind: "NWS point has no forecast URL", seas: "", ok: false };
    const fc = await getJson(forecastUrl, { headers });
    const p0 = fc.properties?.periods?.[0];
    return {
      wind: p0 ? `${p0.name}: ${p0.windSpeed} ${p0.windDirection} — ${p0.shortForecast}` : "No NWS period",
      seas: String(p0?.detailedForecast ?? "").slice(0, 220),
      ok: true,
    };
  } catch {
    return { wind: "NWS unavailable this pull", seas: "", ok: false };
  }
}

async function buoy() {
  try {
    const txt = await fetch("https://www.ndbc.noaa.gov/data/latest_obs/46025.txt", { cache: "no-store" }).then((r) => {
      if (!r.ok) throw new Error("buoy");
      return r.text();
    });
    const dir = txt.match(/Wind:[^()]*\((\d+)/i)?.[1];
    const spd = txt.match(/Wind:[^\n]*?([0-9.]+)\s*kt/i)?.[1];
    return {
      text: `NDBC 46025 Santa Monica Basin${dir ? ` · ${dir}°` : ""}${spd ? ` ${spd} kt` : ""}`,
      spd: spd ? Number(spd) : undefined,
      dir: dir ? Number(dir) : undefined,
      ok: true,
    };
  } catch {
    return { text: "NDBC 46025 unavailable this pull", ok: false };
  }
}

async function tide(date: string) {
  try {
    const compact = date.replaceAll("-", "");
    const url = `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&application=Albie&begin_date=${compact}&end_date=${compact}&datum=MLLW&station=9410660&time_zone=lst_ldt&units=english&interval=hilo&format=json`;
    const json = await getJson(url);
    const rows = (json.predictions ?? []) as { t: string; v: string; type?: string }[];
    if (!rows.length) return "CO-OPS 9410660: no tide rows this date.";
    const line = rows.map((r) => `${r.t.slice(11, 16)} ${r.type || ""} ${Number(r.v).toFixed(1)} ft`).join(" · ");
    const first = rows[0];
    const second = rows[1];
    const ebb = first && second && Number(second.v) < Number(first.v);
    return `LA Harbor 9410660: ${line}. ${ebb ? "Ebb after the first extremum." : "Flood/stand in the window — check the heights."}`;
  } catch {
    return "Tide station 9410660 unavailable this pull.";
  }
}

export async function fetchWeather(lat: number, lon: number, date: string): Promise<WeatherBundle> {
  const today = new Date().toISOString().slice(0, 10);
  const past = date < today;

  const [nwsBlock, buoyBlock, tideLine] = await Promise.all([nws(lat, lon), buoy(), tide(date)]);

  if (process.env.WB_API_KEY?.trim()) {
    try {
      const wb = await fetchWindborne(lat, lon, date);
      return {
        hours: wb.hours,
        conceptionP: wb.conceptionP,
        diegoP: wb.diegoP,
        source: `${wb.source} · ${date}`,
        nws: nwsBlock,
        buoy: buoyBlock,
        tide: tideLine,
      };
    } catch {
      /* fall through to Open-Meteo */
    }
  }

  const [hours, conception, diego] = await Promise.all([
    openMeteo(lat, lon, date, past),
    openMeteo(CONCEPTION.lat, CONCEPTION.lon, date, past).catch(() => [] as HourPoint[]),
    openMeteo(SAN_DIEGO.lat, SAN_DIEGO.lon, date, past).catch(() => [] as HourPoint[]),
  ]);

  return {
    hours,
    conceptionP: conception.map((h) => h.pressure),
    diegoP: diego.map((h) => h.pressure),
    source: past ? `Open-Meteo archive ERA5 · ${date}` : `Open-Meteo forecast · ${date}`,
    nws: nwsBlock,
    buoy: buoyBlock,
    tide: tideLine,
  };
}
