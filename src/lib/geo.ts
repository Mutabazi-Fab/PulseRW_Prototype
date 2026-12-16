/* Distance, formatting and small geography helpers. */
import type { LatLng } from '../store/types';
import { PLACES } from '../data/places';

const EARTH_RADIUS_M = 6371000;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Straight-line distance between two points, in metres (haversine). */
export function distanceM(a: LatLng, b: LatLng): number {
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/** Total length of a path, in metres. */
export function pathLengthM(points: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += distanceM(points[i - 1], points[i]);
  return total;
}

/** A point part of the way from a to b (fraction 0..1). */
export function lerp(a: LatLng, b: LatLng, fraction: number): LatLng {
  return [a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction];
}

export function formatDistance(m: number): string {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
}

/** 125 → "2:05" */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Short ETA text: "45 s" or "6 min". */
export function formatEta(seconds: number): string {
  if (seconds < 60) return `${Math.max(0, Math.round(seconds))} s`;
  return `${Math.round(seconds / 60)} min`;
}

export function formatTime(t: number): string {
  return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function formatDate(t: number): string {
  return new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
}

/** "3 min ago" style text. */
export function timeAgo(t: number, now: number): string {
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return `${s} s ago`;
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  return `${Math.floor(s / 3600)} h ago`;
}

/** Closest known neighbourhood, e.g. "Kimihurura". */
export function placeName(p: LatLng): string {
  let best = PLACES[0];
  for (const place of PLACES) {
    if (distanceM(p, place.pos) < distanceM(p, best.pos)) best = place;
  }
  return best.name;
}

/** Same, as "near Kimihurura" (English; used by dispatch and crew). */
export function areaName(p: LatLng): string {
  return `near ${placeName(p)}`;
}

/** Age in whole years from a yyyy-mm-dd date of birth. */
export function ageFrom(dob: string, now = Date.now()): number | undefined {
  const born = new Date(dob).getTime();
  if (Number.isNaN(born)) return undefined;
  return Math.floor((now - born) / (365.25 * 24 * 60 * 60 * 1000));
}
