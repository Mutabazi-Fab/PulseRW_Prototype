/* =====================================================================
   Emergency contacts: when an incident has a known patient, every
   contact on that patient's profile gets an alert in the Contact app
   (plus a simulated SMS). A contact can answer "I'm on my way" – then
   their simulated position moves towards the patient – or "I can't come".
   ===================================================================== */
import { getState, setState } from './store';
import type { ContactAlert, Incident, Lang } from './types';
import { findIncident, findPatient } from './selectors';
import { contactHome } from '../data/contacts';
import { fallbackRoute, fetchRoadRoute } from '../lib/routing';

const findAlert = (id: string) => getState().contactAlerts.find((a) => a.id === id);

function patchAlert(id: string, patch: Partial<ContactAlert>) {
  setState((s) => ({
    ...s,
    contactAlerts: s.contactAlerts.map((a) => (a.id === id ? { ...a, ...patch } : a)),
  }));
}

/** Alert every emergency contact on the patient's profile (called when an incident is created). */
export function notifyContacts(incident: Incident) {
  const s = getState();
  const patient = findPatient(s, incident.patientId);
  if (!patient || s.contactAlerts.some((a) => a.incidentId === incident.id)) return;
  const now = Date.now();
  const alerts: ContactAlert[] = patient.contacts
    .filter((c) => c.name.trim() && c.phone.trim())
    .map((c, i) => ({
      id: `${incident.id}-c${i}`,
      incidentId: incident.id,
      patientId: patient.id,
      contactName: c.name,
      contactPhone: c.phone,
      relationship: c.relationship,
      status: 'notified',
      pos: contactHome(c.phone),
      route: [],
      legId: 0,
      sentAt: now,
    }));
  if (alerts.length) setState((st) => ({ ...st, contactAlerts: [...alerts, ...st.contactAlerts] }));
}

/** The contact opened the alert. */
export function markAlertSeen(alertId: string) {
  if (findAlert(alertId)?.status === 'notified') patchAlert(alertId, { status: 'seen' });
}

/** "I'm on my way": plan a route to the patient (straight line first, real roads when OSRM answers). */
export function respondComing(alertId: string) {
  const alert = findAlert(alertId);
  const incident = alert && findIncident(getState(), alert.incidentId);
  if (!alert || !incident) return;
  const legId = alert.legId + 1;
  const to = incident.location;
  patchAlert(alertId, { status: 'coming', respondedAt: Date.now(), route: fallbackRoute(alert.pos, to), legId });
  void fetchRoadRoute(alert.pos, to).then((road) => {
    const current = findAlert(alertId);
    if (!road || !current || current.legId !== legId || current.status !== 'coming') return;
    patchAlert(alertId, { route: [...road, to] });
  });
}

export const respondDecline = (alertId: string) =>
  patchAlert(alertId, { status: 'declined', respondedAt: Date.now(), route: [] });

export const markContactArrived = (alertId: string) => patchAlert(alertId, { status: 'arrived', route: [] });

/* ---------- Contact app session ---------- */

export const contactLogin = (phone: string) => setState((s) => ({ ...s, contactApp: { ...s.contactApp, phone } }));
export const contactLogout = () => setState((s) => ({ ...s, contactApp: { ...s.contactApp, phone: null } }));
export const setContactLang = (lang: Lang) => setState((s) => ({ ...s, contactApp: { ...s.contactApp, lang } }));
