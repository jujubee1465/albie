import type { VenueLog } from "./engine/logs";
import { venueKey } from "./engine/logs";

const KEY = "albie:venue-logs";

export function readLogs(): VenueLog[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as VenueLog[];
  } catch {
    return [];
  }
}

export function writeLog(log: VenueLog) {
  const all = readLogs();
  all.push(log);
  localStorage.setItem(KEY, JSON.stringify(all));
  return all;
}

export function logsFor(lat: number, lon: number) {
  const k = venueKey(lat, lon);
  return readLogs().filter((l) => l.venueKey === k);
}

export { venueKey };
