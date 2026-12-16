/* How complete a medical profile is, and the next thing to add.
   Shown on the Home screen so people keep their profile useful for the crew. */
import type { PatientProfile } from '../store/types';
import type { TKey } from './i18n';

const SIX_MONTHS_MS = 183 * 24 * 60 * 60 * 1000;

const CHECKS: [TKey, (p: PatientProfile, now: number) => boolean][] = [
  ['missPhoto', (p) => p.photo.startsWith('data:')],
  ['missDob', (p) => Boolean(p.dob)],
  ['missContacts', (p) => p.contacts.some((c) => c.name.trim() && c.phone.trim())],
  ['missInsurance', (p) => Boolean(p.insurance && p.memberNumber)],
  ['missBlood', (p) => Boolean(p.bloodType) && p.bloodType !== "Don't know"],
  ['missHospital', (p) => Boolean(p.usualHospital)],
  ['missOld', (p, now) => now - p.updatedAt < SIX_MONTHS_MS],
];

export function readiness(p: PatientProfile, now: number) {
  const missing = CHECKS.filter(([, ok]) => !ok(p, now)).map(([key]) => key);
  return { percent: Math.round((100 * (CHECKS.length - missing.length)) / CHECKS.length), missing };
}
