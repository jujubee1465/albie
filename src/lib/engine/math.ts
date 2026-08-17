export function wrap360(deg: number) {
  return ((deg % 360) + 360) % 360;
}

export function signedDelta(from: number, to: number) {
  return ((to - from + 540) % 360) - 180;
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function lerpAngle(a: number, b: number, t: number) {
  return wrap360(a + signedDelta(a, b) * t);
}

export function cardinal(deg: number) {
  const labels = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return labels[Math.round(wrap360(deg) / 22.5) % 16];
}

export function parseHm(hm: string) {
  const [h, m] = hm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function fmtHm(mins: number) {
  const n = ((mins % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(n / 60);
  const m = n % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function isoDay(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function isSoCal(lat: number, lon: number) {
  return lat >= 32.5 && lat <= 34.65 && lon >= -120.7 && lon <= -116.8;
}
