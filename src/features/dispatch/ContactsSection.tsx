/* Dispatch – emergency contacts alerted for a request and how they answered.
   Contacts are told automatically when the patient presses SOS themselves. */
import { BellRing } from 'lucide-react';
import { useSim } from '../../store/store';
import type { Incident, ResponderStatus } from '../../store/types';
import { alertsFor, contactDistanceM, contactEtaSec } from '../../store/selectors';
import { formatDistance, formatEta, formatTime } from '../../lib/geo';

const STATUS: Record<ResponderStatus, { label: string; cls: string }> = {
  notified: { label: 'Alert sent', cls: 'bg-hover text-muted' },
  seen: { label: 'Seen', cls: 'bg-accent-soft text-accent-strong' },
  coming: { label: 'On the way', cls: 'bg-ok-soft text-ok' },
  arrived: { label: 'On scene', cls: 'bg-ok text-panel' },
  declined: { label: "Can't come", cls: 'bg-warn-soft text-warn' },
};

export default function ContactsSection({ incident }: { incident: Incident }) {
  const s = useSim();
  const alerts = alertsFor(s, incident.id);
  if (alerts.length === 0) return null;

  return (
    <div className="border-b border-line px-4 py-3">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted">
        <BellRing className="h-3.5 w-3.5" aria-hidden />
        Emergency contacts alerted
      </p>
      <ul className="space-y-2">
        {alerts.map((a) => {
          const meta = STATUS[a.status];
          return (
            <li key={a.id} className="rounded-lg bg-bg px-3 py-2 ring-1 ring-line">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink">
                  {a.contactName} <span className="font-normal text-muted">· {a.relationship}</span>
                </p>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${meta.cls}`}>{meta.label}</span>
              </div>
              <p className="code mt-0.5 text-xs text-muted">
                {a.contactPhone} · sent {formatTime(a.sentAt)}
                {a.status === 'coming' && ` · ${formatDistance(contactDistanceM(a, incident.location))} · ~${formatEta(contactEtaSec(a, incident.location, s))}`}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[11px] text-muted">Family members are told to go only if safe. App alert and SMS are simulated.</p>
    </div>
  );
}
