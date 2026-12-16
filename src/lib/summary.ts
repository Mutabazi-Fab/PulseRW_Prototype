/* =====================================================================
   "AI-style" one-line summary for the crew, built from a fixed template
   using the patient profile + triage answers. No real AI is used.
   Example: "Female, about 31, motorbike crash at 45 km/h, conscious,
             heavy bleeding, allergic to penicillin (severe)."
   ===================================================================== */
import type { Incident, PatientProfile } from '../store/types';
import { ageFrom } from './geo';

const BLOOD_THINNERS = ['warfarin', 'aspirin', 'rivaroxaban', 'apixaban', 'heparin', 'clopidogrel', 'blood thinner'];

export const isBloodThinner = (medicine: string) =>
  BLOOD_THINNERS.some((word) => medicine.toLowerCase().includes(word));

export function crewSummary(inc: Incident, patient: PatientProfile | undefined, now: number): string {
  const parts: string[] = [];
  const t = inc.triage;

  // Who
  if (patient) {
    const age = ageFrom(patient.dob, now);
    parts.push(`${patient.sex || 'Person'}${age !== undefined ? `, about ${age}` : ''}`);
  } else {
    parts.push('Unknown person (reported by a bystander)');
  }

  // What happened
  if (inc.crash) parts.push(`${inc.crash.vehicle} crash at ${inc.crash.speedKmh} km/h`);
  else if (t.roadAccident) parts.push('road accident');

  // Triage answers
  if (t.breathing === false) parts.push('NOT breathing');
  if (t.conscious === true) parts.push('conscious');
  if (t.conscious === false) parts.push('unconscious');
  if (t.bleeding) parts.push('heavy bleeding');
  if (Object.keys(t).length === 0) parts.push('no triage answers yet');

  // Most important profile facts
  if (patient) {
    const allergies = patient.allergies.map(
      (a) => `${a.name.toLowerCase()}${a.severity === 'Severe' ? ' (severe)' : ''}`,
    );
    if (allergies.length) parts.push(`allergic to ${allergies.join(', ')}`);
    const thinner = patient.medicines.find(isBloodThinner);
    if (thinner) parts.push(`takes ${thinner.toLowerCase()}`);
    if (patient.pregnant) parts.push(`pregnant${patient.pregnancyWeeks ? ` (${patient.pregnancyWeeks} weeks)` : ''}`);
  }

  const text = parts.join(', ');
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}
