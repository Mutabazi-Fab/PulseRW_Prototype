/* The starting state of the simulation (seed data). */
import type { SimState } from './types';
import { seedAmbulances } from '../data/ambulances';
import { HOSPITALS } from '../data/hospitals';
import { DEMO_PATIENTS } from '../data/patients';
import { seedPastRequests } from '../data/history';
import { CRASH_SITE, PATIENT_HOME_GPS } from '../data/places';

export function createInitialState(): SimState {
  const now = Date.now();
  return {
    now,
    view: 'patient',
    timeScale: 1,
    ambulances: seedAmbulances(now),
    hospitals: HOSPITALS,
    patients: DEMO_PATIENTS.map((p) => ({ ...p })),
    incidents: [],
    nextIncidentNo: 101,
    // Simulated earlier jobs today (seconds from request to dispatch)
    dispatchTimes: [74, 51, 96, 63],
    contactAlerts: [],
    pastRequests: seedPastRequests(now),
    patientApp: {
      patientId: null,
      lang: 'en',
      gps: PATIENT_HOME_GPS,
      activeIncidentId: null,
      guide: null,
      onboarded: false,
    },
    contactApp: { phone: null, lang: 'en' },
    crewApp: { ambulanceId: null, ackedIncidentId: null },
    dispatch: { incidentId: null, ambulanceId: null },
    crash: {
      patientId: 'p-aline',
      vehicle: 'motorbike',
      speedKmh: 45,
      impactG: 6,
      stopsAfter: true,
      location: CRASH_SITE,
      phase: 'idle',
      countdownTotal: 30,
    },
    demo: { running: false, step: '' },
  };
}
