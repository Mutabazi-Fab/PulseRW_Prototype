/* =====================================================================
   "Run demo" – plays the whole story automatically in about 2 minutes:
   1. motorbike crash detected, nobody cancels
   2. alert appears on the dispatch dashboard
   3. her brother gets the alert in the Contact app and sets off
   4. a bystander sends an SOS and answers the triage questions
   5. dispatcher assigns the nearest ambulance
   6. crew tablet receives the job and patient summary
   7. ambulance drives, arrives, transports, returns to Available
   ===================================================================== */
import { getState, resetState, setState } from '../../store/store';
import * as A from '../../store/actions';
import * as C from '../../store/contactActions';
import { findAmb, findIncident, hospitalsByDistance, nearestAvailable } from '../../store/selectors';
import type { TriageKey } from '../../store/types';
import { BYSTANDER_SPOT } from '../../data/places';
import { simulateImpact, updateDevice } from '../crash/crashLogic';

const DEMO_SPEED = 15; // ambulances drive 15× faster during the demo
const DEMO_COUNTDOWN_S = 10; // alarm shortened from 30 s for the demo

let runId = 0;
class Cancelled extends Error {}

const caption = (step: string) => setState((s) => ({ ...s, demo: { ...s.demo, step } }));

export async function runDemo() {
  const id = ++runId;
  const alive = () => id === runId;
  const pause = async (ms: number) => {
    await new Promise((r) => setTimeout(r, ms));
    if (!alive()) throw new Cancelled();
  };
  const waitFor = async (condition: () => boolean, timeoutMs = 90_000) => {
    const start = Date.now();
    while (!condition()) {
      if (Date.now() - start > timeoutMs) throw new Error('Demo step timed out');
      await pause(300);
    }
  };

  resetState();
  setState((s) => ({ ...s, timeScale: DEMO_SPEED, demo: { running: true, step: '' } }));

  try {
    // 1 – Crash
    A.setView('crash');
    updateDevice({ patientId: 'p-aline', vehicle: 'motorbike', speedKmh: 45, impactG: 7, stopsAfter: true });
    caption('1/7 · Aline rides a motorbike at 45 km/h. Her crash device is linked to her profile.');
    await pause(3000);
    simulateImpact(DEMO_COUNTDOWN_S);
    caption(`Impact of 7 g, speed drops from 45 to 0 km/h. The alarm sounds and nobody cancels it (shortened to ${DEMO_COUNTDOWN_S} s for the demo).`);
    await waitFor(() => getState().crash.phase === 'sent');
    const incidentId = getState().crash.incidentId!;

    // 2 – Dispatch sees the alert
    A.setView('dispatch');
    A.selectIncident(incidentId);
    caption('2/7 · The crash alert reaches dispatch: “Possible accident - unconfirmed”, with impact and speed.');
    await pause(5000);

    // 3 – Emergency contact gets the alert
    const alertId = getState().contactAlerts.find((a) => a.incidentId === incidentId)?.id;
    if (alertId) {
      C.contactLogin('+250 788 000 201');
      A.setView('contact');
      caption('3/7 · At the same moment Jean Bosco, Aline’s brother, gets an alert on his phone with her location.');
      await pause(4000);
      C.markAlertSeen(alertId);
      caption('He is about 1 km away. The app says: only go if it is safe – the ambulance is already being sent.');
      await pause(4000);
      C.respondComing(alertId);
      caption('He taps “I’m on my way”. Dispatch and the crew can now see him moving towards Aline.');
      await pause(3500);
    }

    // 4 – Bystander SOS + triage
    A.patientLogin('p-grace');
    A.setPatientGps(BYSTANDER_SPOT);
    A.setView('patient');
    caption('4/7 · Grace, a bystander, presses SOS and chooses “Someone else”. Her request is matched to the crash.');
    await pause(2500);
    A.sendSos(true, BYSTANDER_SPOT);
    await pause(2000);
    const answers: [TriageKey, boolean, string][] = [
      ['breathing', true, 'Breathing? Yes'],
      ['conscious', true, 'Conscious? Yes'],
      ['bleeding', true, 'Heavy bleeding? Yes'],
      ['roadAccident', true, 'Road accident? Yes'],
    ];
    for (const [key, value, text] of answers) {
      caption(`Triage · ${text}`);
      A.answerTriage(incidentId, key, value);
      await pause(1700);
    }
    caption('The assistant opens the “Severe bleeding” guide – no diagnosis, only first aid steps.');
    await pause(3500);

    // 5 – Dispatcher assigns
    A.setView('dispatch');
    A.selectIncident(incidentId);
    caption('5/7 · Now confirmed by a bystander. The dispatcher assigns the nearest available ambulance.');
    await pause(3500);
    const incident = findIncident(getState(), incidentId)!;
    const best = nearestAvailable(getState(), incident.location, 1)[0];
    if (!best) throw new Error('No ambulance available');
    const ambId = best.amb.id;
    A.assignAmbulance(incidentId, ambId);
    caption(`${ambId} assigned and locked – it can no longer be given to another request.`);
    await pause(3000);

    // 6 – Crew tablet
    A.crewLogin(ambId);
    A.setView('crew');
    caption('6/7 · The crew tablet rings. The summary is generated from Aline’s profile and the triage answers.');
    await pause(4500);
    A.ackJob(incidentId);
    await pause(3500);

    // 7 – Drive, arrive, transport, return
    A.setPatientGuide(null); // close the guide so the tracking map is visible
    A.setView('patient');
    caption('7/7 · Grace sees the ambulance moving and the ETA counting down.');
    await pause(7000);
    A.setView('dispatch');
    caption('Dispatch follows the ambulance – and Jean Bosco (green circle) – live on the map…');
    await waitFor(() => findAmb(getState(), ambId)?.status === 'on_scene');
    A.setView('crew');
    caption('Within 100 m of the patient, the status changes to “On scene” automatically.');
    await pause(4000);
    const hospital = hospitalsByDistance(getState(), incident.location)[0].hospital;
    A.setDestination(ambId, hospital.id);
    A.changeStatus(ambId, 'transporting');
    caption(`Patient loaded. Transporting to ${hospital.name}.`);
    await pause(3000);
    A.setView('dispatch');
    await waitFor(() => findAmb(getState(), ambId)?.status === 'at_hospital');
    A.setView('crew');
    caption('Inside the hospital area, the status changes to “At hospital” automatically.');
    await pause(3500);
    A.changeStatus(ambId, 'cleaning');
    caption('Handover done. The ambulance is cleaned…');
    await pause(3500);
    A.changeStatus(ambId, 'available');
    A.selectIncident(null);
    A.setView('dispatch');
    caption(`Demo complete – ${ambId} is Available again. Average time to dispatch is updated.`);
  } catch (err) {
    if (!(err instanceof Cancelled)) {
      console.warn(err);
      caption('Demo stopped: something did not go as planned. Press Reset and try again.');
    }
  } finally {
    if (alive()) setState((s) => ({ ...s, timeScale: 1, demo: { ...s.demo, running: false } }));
  }
}

export function stopDemo() {
  runId++;
  setState((s) => ({ ...s, timeScale: 1, demo: { running: false, step: '' } }));
}
