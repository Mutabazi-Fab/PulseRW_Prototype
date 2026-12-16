/* =====================================================================
   Everything that CHANGES the shared state lives here.
   Views call these functions; the change appears in every view live.
   ===================================================================== */
import { getState, patchAmbulance, patchIncident, setState } from './store';
import type {
  AmbStatus, Ambulance, CrashInfo, Incident, IncidentStatus, Lang, LatLng,
  PatientProfile, Source, TriageKey, ViewId,
} from './types';
import {
  findAmb, findHospital, findIncident, isLocationUnknown, nearestAvailable, type Suggestion,
} from './selectors';
import { areaName, distanceM, pathLengthM } from '../lib/geo';
import { fallbackRoute, fetchRoadRoute } from '../lib/routing';
import { STATUS_META } from '../lib/status';
import type { GuideId } from '../features/firstaid/guides';
import { notifyContacts } from './contactActions';

/* ---------- App shell ---------- */

export const setView = (view: ViewId) => setState((s) => ({ ...s, view }));
export const setTimeScale = (timeScale: number) => setState((s) => ({ ...s, timeScale }));

/* ---------- Routes ---------- */

/** Give an ambulance a route to `to`: a quick fallback first, then real roads when OSRM answers. */
export function planRoute(ambId: string, to: LatLng) {
  const amb = findAmb(getState(), ambId);
  if (!amb) return;
  const legId = amb.legId + 1;
  const from = amb.pos;
  const quick = fallbackRoute(from, to);
  patchAmbulance(ambId, { route: quick, legId, legTotalM: pathLengthM([from, ...quick]) });
  void fetchRoadRoute(from, to).then((road) => {
    const current = findAmb(getState(), ambId);
    if (!road || !current || current.legId !== legId) return; // a newer route exists
    const route = [...road, to];
    patchAmbulance(ambId, { route, legTotalM: pathLengthM([current.pos, ...route]) + distanceM(from, current.pos) });
  });
}

/* ---------- Incidents ---------- */

interface NewIncident {
  source: Source;
  location: LatLng;
  patientId?: string;
  reporterId?: string;
  forSomeoneElse: boolean;
  crash?: CrashInfo;
}

const MERGE_RADIUS_M = 300;
const MERGE_WINDOW_MS = 15 * 60 * 1000;

/**
 * Create a new request. If an SOS comes from the same place as a recent
 * crash-device alert, it is merged into it ("confirmed by bystander").
 */
export function createIncident(input: NewIncident): string {
  const s = getState();
  if (input.source !== 'crash_device') {
    const crash = s.incidents.find(
      (i) =>
        i.source === 'crash_device' &&
        i.status !== 'closed' &&
        distanceM(i.location, input.location) < MERGE_RADIUS_M &&
        Date.now() - i.createdAt < MERGE_WINDOW_MS,
    );
    if (crash) {
      patchIncident(crash.id, { confirmedByBystander: true, reporterId: input.reporterId });
      return crash.id;
    }
  }
  const id = `inc-${s.nextIncidentNo}`;
  const incident: Incident = {
    ...input,
    id,
    number: s.nextIncidentNo,
    createdAt: Date.now(),
    area: areaName(input.location),
    triage: {},
    status: 'pending',
  };
  setState((st) => ({ ...st, incidents: [incident, ...st.incidents], nextIncidentNo: st.nextIncidentNo + 1 }));
  notifyContacts(incident); // family gets an alert in the Contact app (if the patient is known)
  return id;
}

export function answerTriage(incidentId: string, key: TriageKey, value: boolean) {
  const inc = findIncident(getState(), incidentId);
  if (inc) patchIncident(incidentId, { triage: { ...inc.triage, [key]: value } });
}

/* ---------- Assigning an ambulance (with a lock) ---------- */

export type AssignResult = { ok: true } | { ok: false; message: string; next?: Suggestion };

/**
 * Assign + lock. JavaScript runs one action at a time, so this check-then-set
 * is atomic: the first request to claim an ambulance wins, the second gets an error.
 */
export function assignAmbulance(incidentId: string, ambId: string): AssignResult {
  const s = getState();
  const inc = findIncident(s, incidentId);
  const amb = findAmb(s, ambId);
  if (!inc || !amb) return { ok: false, message: 'Request or ambulance not found.' };
  if (inc.ambulanceId) return { ok: false, message: `This request already has ${inc.ambulanceId}.` };

  const locked = amb.incidentId ? findIncident(s, amb.incidentId) : undefined;
  const unknown = isLocationUnknown(amb, Date.now());
  if (amb.status !== 'available' || locked || unknown) {
    const reason = locked
      ? `${amb.id} is already locked to request #${locked.number}`
      : unknown
        ? `${amb.id} has no recent GPS position`
        : `${amb.id} is ${STATUS_META[amb.status].label.toLowerCase()}`;
    const next = nearestAvailable(s, inc.location, 1, [amb.id])[0];
    return { ok: false, message: `${reason}. An ambulance can never be assigned twice.`, next };
  }

  const now = Date.now();
  setState((st) => ({
    ...st,
    ambulances: st.ambulances.map((a) =>
      a.id === ambId ? { ...a, status: 'dispatched', incidentId, hospitalId: undefined } : a,
    ),
    incidents: st.incidents.map((i) =>
      i.id === incidentId ? { ...i, status: 'assigned', ambulanceId: ambId, assignedAt: now } : i,
    ),
    dispatchTimes: [...st.dispatchTimes, Math.round((now - inc.createdAt) / 1000)],
  }));
  planRoute(ambId, inc.location);
  return { ok: true };
}

/* ---------- Status changes (crew buttons and dispatcher override) ---------- */

const INCIDENT_STATUS_FOR: Partial<Record<AmbStatus, IncidentStatus>> = {
  dispatched: 'assigned',
  on_scene: 'on_scene',
  transporting: 'transporting',
  at_hospital: 'at_hospital',
};

export function changeStatus(ambId: string, status: AmbStatus) {
  const s = getState();
  const amb = findAmb(s, ambId);
  if (!amb) return;
  const inc = findIncident(s, amb.incidentId);
  const patch: Partial<Ambulance> = { status };
  if (status !== 'dispatched' && status !== 'transporting') patch.route = [];

  // Cleaning / Ready / Out of service end the ambulance's link to the job
  const releases = status === 'available' || status === 'cleaning' || status === 'out_of_service';
  if (inc && releases) {
    patch.incidentId = undefined;
    patch.hospitalId = undefined;
    patchIncident(
      inc.id,
      inc.status === 'assigned' || inc.status === 'pending'
        ? { status: 'pending', ambulanceId: undefined, assignedAt: undefined } // back to the queue
        : { status: 'closed' },
    );
  } else if (inc && INCIDENT_STATUS_FOR[status]) {
    patchIncident(inc.id, {
      status: INCIDENT_STATUS_FOR[status],
      ...(status === 'on_scene' && !inc.arrivedAt ? { arrivedAt: Date.now() } : {}),
    });
  }
  patchAmbulance(ambId, patch);

  if (status === 'dispatched' && inc) planRoute(ambId, inc.location);
  if (status === 'transporting') {
    const hospital = findHospital(s, amb.hospitalId);
    if (hospital) planRoute(ambId, hospital.pos);
  }
}

export function setDestination(ambId: string, hospitalId: string) {
  const s = getState();
  const amb = findAmb(s, ambId);
  const hospital = findHospital(s, hospitalId);
  if (!amb || !hospital) return;
  patchAmbulance(ambId, { hospitalId });
  if (amb.incidentId) patchIncident(amb.incidentId, { hospitalId });
  if (amb.status === 'transporting') planRoute(ambId, hospital.pos);
}

export const setGpsLost = (ambId: string, gpsLost: boolean) => patchAmbulance(ambId, { gpsLost });

/* ---------- Dispatch dashboard selection ---------- */

export const selectIncident = (incidentId: string | null) =>
  setState((s) => ({ ...s, dispatch: { incidentId, ambulanceId: null } }));
export const selectAmbulance = (ambulanceId: string | null) =>
  setState((s) => ({ ...s, dispatch: { ...s.dispatch, ambulanceId } }));

/* ---------- Crew app ---------- */

export const crewLogin = (ambulanceId: string) =>
  setState((s) => ({ ...s, crewApp: { ambulanceId, ackedIncidentId: null } }));
export const crewLogout = () => setState((s) => ({ ...s, crewApp: { ambulanceId: null, ackedIncidentId: null } }));
export const ackJob = (incidentId: string) =>
  setState((s) => ({ ...s, crewApp: { ...s.crewApp, ackedIncidentId: incidentId } }));

/* ---------- Patient app ---------- */

const setPatientApp = (patch: Partial<ReturnType<typeof getState>['patientApp']>) =>
  setState((s) => ({ ...s, patientApp: { ...s.patientApp, ...patch } }));

export function patientLogin(patientId: string) {
  const profile = getState().patients.find((p) => p.id === patientId);
  setPatientApp({ patientId, activeIncidentId: null, guide: null, onboarded: true, ...(profile ? { lang: profile.language } : {}) });
}
export const finishOnboarding = () => setPatientApp({ onboarded: true });
export const patientLogout = () => setPatientApp({ patientId: null, activeIncidentId: null, guide: null });
export const setLang = (lang: Lang) => setPatientApp({ lang });
export const setPatientGps = (gps: LatLng) => setPatientApp({ gps });
export const closePatientEmergency = () => setPatientApp({ activeIncidentId: null, guide: null });
export const setPatientGuide = (guide: GuideId | null) => setPatientApp({ guide });

export function saveProfile(profile: PatientProfile) {
  const saved = { ...profile, updatedAt: Date.now() };
  setState((s) => ({
    ...s,
    patients: s.patients.some((p) => p.id === saved.id)
      ? s.patients.map((p) => (p.id === saved.id ? saved : p))
      : [...s.patients, saved],
  }));
}

/** SOS from the Patient app. Returns the incident id. */
export function sendSos(forSomeoneElse: boolean, location: LatLng): string {
  const me = getState().patientApp.patientId ?? undefined;
  const id = createIncident({
    source: forSomeoneElse ? 'bystander' : 'app_sos',
    location,
    patientId: forSomeoneElse ? undefined : me,
    reporterId: me,
    forSomeoneElse,
  });
  setPatientApp({ activeIncidentId: id, gps: location, guide: null });
  return id;
}
