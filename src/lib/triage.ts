/* =====================================================================
   Rule-based quick triage (NO diagnosis – fixed rules only).
   Questions: breathing → conscious → heavy bleeding → road accident.
   ===================================================================== */
import type { Incident, Priority, Triage, TriageKey } from '../store/types';
import type { GuideId } from '../features/firstaid/guides';

export const TRIAGE_ORDER: TriageKey[] = ['breathing', 'conscious', 'bleeding', 'roadAccident'];

export const TRIAGE_SHORT: Record<TriageKey, string> = {
  breathing: 'Breathing',
  conscious: 'Conscious',
  bleeding: 'Heavy bleeding',
  roadAccident: 'Road accident',
};

/** The next question to ask, or null when triage is finished. */
export function nextQuestion(t: Triage): TriageKey | null {
  // Not breathing → stop asking and go straight to CPR.
  if (t.breathing === false) return null;
  return TRIAGE_ORDER.find((k) => t[k] === undefined) ?? null;
}

export const triageStarted = (t: Triage) => Object.keys(t).length > 0;

/** Which first aid guide matches the answers (most urgent first). */
export function guideFor(t: Triage): GuideId {
  if (t.breathing === false) return 'cpr-adult';
  if (t.bleeding) return 'bleeding';
  if (t.conscious === false) return 'recovery';
  if (t.roadAccident) return 'road';
  return 'recovery';
}

/** Suggested priority for the dispatcher (they can still decide). */
export function priorityOf(i: Incident): Priority {
  const t = i.triage;
  if (i.source === 'crash_device') return 'high';
  if (t.breathing === false || t.conscious === false || t.bleeding) return 'high';
  if (!triageStarted(t) || t.roadAccident) return 'medium';
  return 'low';
}
