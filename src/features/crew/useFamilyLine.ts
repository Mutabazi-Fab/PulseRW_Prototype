/* Crew – a short line when a family member is on the way or already with the patient. */
import { useSim } from '../../store/store';
import type { Incident } from '../../store/types';
import { alertsFor, contactEtaSec } from '../../store/selectors';
import { formatEta } from '../../lib/geo';

export function useFamilyLine(incident: Incident): string | null {
  const s = useSim();
  const alerts = alertsFor(s, incident.id);
  const here = alerts.find((a) => a.status === 'arrived');
  if (here) return `${here.contactName} (${here.relationship.toLowerCase()}) is with the patient`;
  const coming = alerts.find((a) => a.status === 'coming');
  if (coming) return `${coming.contactName} (${coming.relationship.toLowerCase()}) is on the way · ~${formatEta(contactEtaSec(coming, incident.location, s))}`;
  return null;
}
