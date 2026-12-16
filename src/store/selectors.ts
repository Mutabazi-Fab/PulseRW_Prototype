/* =====================================================================
   Read-only helpers ("selectors"): find things and compute distances,
   ETAs and the nearest available ambulances.
   ===================================================================== */
import type { Ambulance, ContactAlert, Hospital, Incident, LatLng, PatientProfile, SimState } from './types';
import { distanceM, pathLengthM } from '../lib/geo';

/** A family member coming to help, by moto-taxi (25 km/h) before any demo speed-up. */
export const CONTACT_SPEED_MS = 25 / 3.6;
/** A coming contact counts as "arrived" this close to the patient. */
export const ARRIVE_CONTACT_M = 40;

export const contactSpeedMs = (s: SimState) => CONTACT_SPEED_MS * s.timeScale;

export const alertsFor = (s: SimState, incidentId?: string | null): ContactAlert[] =>
  incidentId ? s.contactAlerts.filter((a) => a.incidentId === incidentId) : [];

/** Distance left for a contact: along their route if moving, else by road estimate. */
export const contactDistanceM = (a: ContactAlert, to: LatLng) =>
  a.route.length ? pathLengthM([a.pos, ...a.route]) : distanceM(a.pos, to) * 1.35;

export const contactEtaSec = (a: ContactAlert, to: LatLng, s: SimState) => contactDistanceM(a, to) / contactSpeedMs(s);

/** Average ambulance speed in Kigali traffic (45 km/h) before any demo speed-up. */
export const BASE_SPEED_MS = 45 / 3.6;
/** No GPS ping for this long → "Location unknown". */
export const STALE_MS = 2 * 60 * 1000;
/** Auto "On scene" when this close to the patient. */
export const ARRIVE_SCENE_M = 100;
/** Auto "At hospital" when this close to the hospital. */
export const ARRIVE_HOSPITAL_M = 150;
/** Straight-line distance × this ≈ distance by road. */
const ROAD_FACTOR = 1.35;

/** Metres the ambulance drives per real second (includes the sim speed). */
export const speedMs = (s: SimState) => BASE_SPEED_MS * s.timeScale;

export const isLocationUnknown = (a: Ambulance, now: number) => now - a.lastUpdate > STALE_MS;

export const isMoving = (a: Ambulance) =>
  (a.status === 'dispatched' || a.status === 'transporting') && a.route.length > 0;

export const remainingM = (a: Ambulance) => pathLengthM([a.pos, ...a.route]);

export const etaSec = (a: Ambulance, s: SimState) => remainingM(a) / speedMs(s);

export const findAmb = (s: SimState, id?: string | null): Ambulance | undefined =>
  id ? s.ambulances.find((a) => a.id === id) : undefined;

export const findIncident = (s: SimState, id?: string | null): Incident | undefined =>
  id ? s.incidents.find((i) => i.id === id) : undefined;

export const findPatient = (s: SimState, id?: string | null): PatientProfile | undefined =>
  id ? s.patients.find((p) => p.id === id) : undefined;

export const findHospital = (s: SimState, id?: string | null): Hospital | undefined =>
  id ? s.hospitals.find((h) => h.id === id) : undefined;

export const isOpen = (i: Incident) => i.status !== 'closed';

export interface Suggestion {
  amb: Ambulance;
  distM: number;
  etaSec: number;
}

/** The nearest ambulances that may be assigned (available, not locked, GPS OK). */
export function nearestAvailable(s: SimState, to: LatLng, count = 3, exclude: string[] = []): Suggestion[] {
  const now = Date.now();
  return s.ambulances
    .filter(
      (a) =>
        a.status === 'available' &&
        !a.incidentId &&
        !isLocationUnknown(a, now) &&
        !exclude.includes(a.id),
    )
    .map((a) => {
      const distM = distanceM(a.pos, to) * ROAD_FACTOR;
      return { amb: a, distM, etaSec: distM / speedMs(s) };
    })
    .sort((x, y) => x.distM - y.distM)
    .slice(0, count);
}

export function hospitalsByDistance(s: SimState, from: LatLng) {
  return s.hospitals
    .map((hospital) => ({ hospital, distM: distanceM(from, hospital.pos) * ROAD_FACTOR }))
    .sort((a, b) => a.distM - b.distM);
}
