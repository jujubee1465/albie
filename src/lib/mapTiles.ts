export function latLonToTile(lat: number, lon: number, z: number) {
  const n = 2 ** z;
  const x = ((lon + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const y = ((1 - Math.asinh(Math.tan(latRad)) / Math.PI) / 2) * n;
  return { x: Math.floor(x), y: Math.floor(y), fx: x - Math.floor(x), fy: y - Math.floor(y) };
}

export function quietTile(z: number, x: number, y: number) {
  const host = ["a", "b", "c", "d"][(Math.abs(x + y) % 4) as 0 | 1 | 2 | 3];
  return `https://${host}.basemaps.cartocdn.com/light_nolabels/${z}/${x}/${y}@2x.png`;
}

export function otmTile(z: number, x: number, y: number) {
  const host = ["a", "b", "c"][(Math.abs(x + y) % 3) as 0 | 1 | 2];
  return `https://${host}.tile.opentopomap.org/${z}/${x}/${y}.png`;
}

export function osmTile(z: number, x: number, y: number) {
  return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
}

export function bearingPoint(cx: number, cy: number, deg: number, r: number) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: cx + r * Math.sin(rad),
    y: cy - r * Math.cos(rad),
  };
}
