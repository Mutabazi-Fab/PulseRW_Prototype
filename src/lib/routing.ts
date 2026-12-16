/* =====================================================================
   Routes for the simulated ambulances.
   1. fetchRoadRoute() asks the free public OSRM demo server for a real
      road route (OpenStreetMap roads).
   2. If that fails (offline, slow network) fallbackRoute() draws a
      gentle curve so the demo still works without internet routing.
   ===================================================================== */
import type { LatLng } from '../store/types';
import { lerp } from './geo';

const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving';
const TIMEOUT_MS = 5000;

export async function fetchRoadRoute(from: LatLng, to: LatLng): Promise<LatLng[] | null> {
  const url = `${OSRM_URL}/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      routes?: { geometry?: { coordinates?: [number, number][] } }[];
    };
    const coords = json.routes?.[0]?.geometry?.coordinates;
    if (!coords?.length) return null;
    // OSRM gives [lng, lat]; Leaflet wants [lat, lng]
    return coords.map(([lng, lat]) => [lat, lng] as LatLng);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Offline fallback: a smooth curve (quadratic Bézier) from A to B. */
export function fallbackRoute(from: LatLng, to: LatLng): LatLng[] {
  const mid = lerp(from, to, 0.5);
  const dLat = to[0] - from[0];
  const dLng = to[1] - from[1];
  const control: LatLng = [mid[0] + dLng * 0.2, mid[1] - dLat * 0.2];
  const points: LatLng[] = [];
  const STEPS = 24;
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS;
    points.push(lerp(lerp(from, control, t), lerp(control, to, t), t));
  }
  return points;
}
