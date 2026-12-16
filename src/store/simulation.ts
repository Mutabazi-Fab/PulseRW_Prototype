/* =====================================================================
   The simulation clock. Every second it:
   1. moves ambulances along their routes (speed × sim speed),
   2. records a GPS ping (unless that ambulance's GPS is "lost"),
   3. switches status automatically:
        dispatched   → on_scene     within 100 m of the patient
        transporting → at_hospital  within 150 m of the hospital
   4. moves family members who are coming to help,
   5. checks the crash-device countdown.
   ===================================================================== */
import { setState } from './store';
import type { Ambulance, ContactAlert, Incident, LatLng } from './types';
import { ARRIVE_CONTACT_M, ARRIVE_HOSPITAL_M, ARRIVE_SCENE_M, contactSpeedMs, isMoving, speedMs } from './selectors';
import { distanceM, lerp } from '../lib/geo';
import { checkCrashCountdown } from '../features/crash/crashLogic';

const TICK_MS = 1000;

/** Move `meters` along the route, dropping the points already passed. */
function advanceAlong(pos: LatLng, route: LatLng[], meters: number) {
  let p = pos;
  let r = route;
  let left = meters;
  while (r.length > 0 && left > 0) {
    const d = distanceM(p, r[0]);
    if (d <= left) {
      left -= d;
      p = r[0];
      r = r.slice(1);
    } else {
      p = lerp(p, r[0], left / d);
      left = 0;
    }
  }
  return { pos: p, route: r };
}

function tick() {
  const now = Date.now();
  setState((s) => {
    const step = speedMs(s);
    let incidents = s.incidents;
    const updateIncident = (id: string, patch: Partial<Incident>) => {
      incidents = incidents.map((i) => (i.id === id ? { ...i, ...patch } : i));
    };

    const ambulances = s.ambulances.map((a): Ambulance => {
      if (a.gpsLost) return a; // no ping: position frozen and lastUpdate gets old
      const next: Ambulance = { ...a, lastUpdate: now };
      if (isMoving(a)) Object.assign(next, advanceAlong(a.pos, a.route, step));

      const inc = incidents.find((i) => i.id === a.incidentId);
      if (inc && next.status === 'dispatched' && distanceM(next.pos, inc.location) <= ARRIVE_SCENE_M) {
        next.status = 'on_scene';
        next.route = [];
        updateIncident(inc.id, { status: 'on_scene', arrivedAt: now });
      }
      const hospital = s.hospitals.find((h) => h.id === a.hospitalId);
      if (inc && hospital && next.status === 'transporting' && distanceM(next.pos, hospital.pos) <= ARRIVE_HOSPITAL_M) {
        next.status = 'at_hospital';
        next.route = [];
        updateIncident(inc.id, { status: 'at_hospital' });
      }
      return next;
    });

    // Family members who answered "I'm on my way" move towards the patient.
    const contactStep = contactSpeedMs(s);
    const contactAlerts = s.contactAlerts.map((c): ContactAlert => {
      if (c.status !== 'coming') return c;
      const inc = incidents.find((i) => i.id === c.incidentId);
      // Patient already taken away (or request closed): stop moving.
      if (!inc || !['pending', 'assigned', 'on_scene'].includes(inc.status)) return c.route.length ? { ...c, route: [] } : c;
      const next: ContactAlert = { ...c, ...advanceAlong(c.pos, c.route, contactStep) };
      if (distanceM(next.pos, inc.location) <= ARRIVE_CONTACT_M) return { ...next, status: 'arrived', route: [] };
      return next;
    });

    return { ...s, now, ambulances, incidents, contactAlerts };
  });
  checkCrashCountdown(now);
}

let started = false;

export function startSimulation() {
  if (started) return;
  started = true;
  setInterval(tick, TICK_MS);
}
