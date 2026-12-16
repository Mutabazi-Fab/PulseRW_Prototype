/* =====================================================================
   All shared data types for PulseRW.
   Every view (patient, dispatch, crew, crash device) reads the same
   SimState, so a change in one view shows up live in the others.
   ===================================================================== */

import type { GuideId } from '../features/firstaid/guides';

export type LatLng = [number, number];
export type ViewId = 'patient' | 'dispatch' | 'crew' | 'crash' | 'contact';
export type Lang = 'en' | 'rw' | 'fr';

/* ---------- Ambulances & hospitals ---------- */

export type AmbStatus =
  | 'available'
  | 'dispatched'
  | 'on_scene'
  | 'transporting'
  | 'at_hospital'
  | 'cleaning'
  | 'out_of_service';

export interface Ambulance {
  id: string; // e.g. "AMB-03"
  plate: string;
  base: string;
  crew: string[];
  pos: LatLng;
  status: AmbStatus;
  lastUpdate: number; // time of the last GPS ping
  gpsLost: boolean; // simulated GPS failure: no more pings
  route: LatLng[]; // remaining points still to drive
  legId: number; // bumped every time a new route is planned
  legTotalM?: number; // length of the current route when it was planned (progress bars)
  incidentId?: string; // the job this ambulance is locked to
  hospitalId?: string; // destination hospital
}

export interface Hospital {
  id: string;
  name: string;
  short: string;
  pos: LatLng;
  services: string;
}

/* ---------- Patients ---------- */

export type Insurance = 'Mutuelle de Santé' | 'RSSB' | 'MMI' | 'Private';
export type Severity = 'Mild' | 'Moderate' | 'Severe';

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface Allergy {
  name: string;
  severity: Severity;
}

export interface PatientProfile {
  id: string;
  fullName: string;
  photo: string; // data URL, 'avatar' (initials) or '' (missing)
  dob: string; // yyyy-mm-dd
  sex: 'Female' | 'Male' | '';
  phone: string;
  language: Lang;
  contacts: EmergencyContact[];
  insurance: Insurance | '';
  memberNumber: string;
  bloodType: string;
  bloodConfirmed: boolean;
  allergies: Allergy[];
  conditions: string[];
  medicines: string[];
  history: string[]; // past accidents and surgeries
  implants: string[];
  pregnant: boolean;
  pregnancyWeeks?: number;
  disabilities: string[];
  usualHospital: string;
  updatedAt: number;
}

/* ---------- Incidents (requests) ---------- */

export type Source = 'app_sos' | 'bystander' | 'crash_device';
export type Priority = 'high' | 'medium' | 'low';
export type TriageKey = 'breathing' | 'conscious' | 'bleeding' | 'roadAccident';
export type Triage = Partial<Record<TriageKey, boolean>>;
export type IncidentStatus =
  | 'pending'
  | 'assigned'
  | 'on_scene'
  | 'transporting'
  | 'at_hospital'
  | 'closed';
export type Vehicle = 'car' | 'motorbike';

export interface CrashInfo {
  vehicle: Vehicle;
  impactG: number;
  speedKmh: number; // speed just before impact
  smsSent: boolean;
}

export interface Incident {
  id: string;
  number: number;
  createdAt: number;
  source: Source;
  location: LatLng;
  area: string;
  patientId?: string; // profile of the person who needs help (if known)
  reporterId?: string; // app user who sent the SOS
  forSomeoneElse: boolean;
  triage: Triage;
  status: IncidentStatus;
  ambulanceId?: string;
  assignedAt?: number;
  arrivedAt?: number;
  hospitalId?: string;
  crash?: CrashInfo;
  confirmedByBystander?: boolean;
}

/* ---------- Emergency contacts (contact app) ---------- */

/** notified → seen → coming → arrived, or declined ("I can't come"). */
export type ResponderStatus = 'notified' | 'seen' | 'coming' | 'arrived' | 'declined';

/** One alert sent to one emergency contact for one incident. */
export interface ContactAlert {
  id: string;
  incidentId: string;
  patientId: string;
  contactName: string;
  contactPhone: string; // identifies the contact's app account
  relationship: string;
  status: ResponderStatus;
  pos: LatLng; // contact's simulated position
  route: LatLng[]; // remaining points while coming
  legId: number;
  sentAt: number;
  respondedAt?: number;
}

/** A past request shown in the patient's History tab (seed data). */
export interface PastRequest {
  id: string;
  patientId: string;
  date: number;
  area: string;
  source: Source;
  forSomeoneElse: boolean;
  ambulanceId: string;
  responseMin: number; // minutes from request to ambulance arrival
  hospital?: string; // undefined = treated on scene
}

/* ---------- Crash device ---------- */

export type CrashPhase = 'idle' | 'countdown' | 'sent' | 'cancelled' | 'no_trigger';

export interface ImpactCheck {
  speedOk: boolean;
  impactOk: boolean;
  stopped: boolean;
  triggered: boolean;
}

export interface CrashDevice {
  patientId: string;
  vehicle: Vehicle;
  speedKmh: number;
  impactG: number;
  stopsAfter: boolean;
  location: LatLng;
  phase: CrashPhase;
  countdownTotal: number;
  countdownEnds?: number;
  lastCheck?: ImpactCheck;
  lastImpactSpeed?: number;
  incidentId?: string;
  sentAt?: number;
}

/* ---------- The whole simulated world ---------- */

export interface SimState {
  now: number;
  view: ViewId;
  timeScale: number; // 1 = real time, 10 = ten times faster
  ambulances: Ambulance[];
  hospitals: Hospital[];
  patients: PatientProfile[];
  incidents: Incident[];
  nextIncidentNo: number;
  dispatchTimes: number[]; // seconds from request to assignment, today
  contactAlerts: ContactAlert[];
  pastRequests: PastRequest[];
  patientApp: {
    patientId: string | null;
    lang: Lang;
    gps: LatLng;
    activeIncidentId: string | null;
    guide: GuideId | null; // first aid guide open during an emergency
    onboarded: boolean; // intro screens + consent seen
  };
  contactApp: { phone: string | null; lang: Lang };
  crewApp: { ambulanceId: string | null; ackedIncidentId: string | null };
  dispatch: { incidentId: string | null; ambulanceId: string | null };
  crash: CrashDevice;
  demo: { running: boolean; step: string };
}
