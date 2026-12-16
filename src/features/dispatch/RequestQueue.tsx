/* Incoming request queue (newest first): time, location, source, triage, priority. */
import { MapPin } from 'lucide-react';
import { useSim } from '../../store/store';
import type { Incident } from '../../store/types';
import { isOpen } from '../../store/selectors';
import { selectIncident } from '../../store/actions';
import { formatTime, timeAgo } from '../../lib/geo';
import { priorityOf, TRIAGE_ORDER, TRIAGE_SHORT } from '../../lib/triage';
import { INCIDENT_STATUS_LABEL } from '../../lib/status';
import { PriorityTag, SourceTag } from '../../components/Badges';

export function TriageChips({ incident }: { incident: Incident }) {
  const answered = TRIAGE_ORDER.filter((k) => incident.triage[k] !== undefined);
  if (!answered.length) return <p className="text-xs italic text-muted">No triage answers yet</p>;
  return (
    <div className="flex flex-wrap gap-1">
      {answered.map((k) => {
        const yes = incident.triage[k];
        const bad = (k === 'breathing' || k === 'conscious') ? !yes : yes;
        return (
          <span key={k} className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${bad ? 'bg-sos-soft text-sos' : 'bg-hover text-muted'}`}>
            {TRIAGE_SHORT[k]}: {yes ? 'Yes' : 'No'}
          </span>
        );
      })}
    </div>
  );
}

function QueueItem({ incident, selected, now }: { incident: Incident; selected: boolean; now: number }) {
  const crash = incident.source === 'crash_device';
  return (
    <button
      onClick={() => selectIncident(selected ? null : incident.id)}
      className={`slide-up w-full border-l-4 p-3 text-left transition ${
        selected ? 'border-accent bg-accent-soft' : incident.status === 'pending' ? 'border-sos bg-panel hover:bg-hover' : 'border-transparent bg-panel hover:bg-hover'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="code text-sm font-semibold text-ink">#{incident.number}</span>
        <PriorityTag priority={priorityOf(incident)} />
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <SourceTag source={incident.source} />
        {crash && (
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${incident.confirmedByBystander ? 'bg-warn-soft text-warn' : 'bg-sos text-panel'}`}>
            {incident.confirmedByBystander ? 'Confirmed by bystander' : 'Possible accident - unconfirmed'}
          </span>
        )}
      </div>
      <p className="mt-1.5 flex items-center gap-1 text-sm font-semibold text-ink"><MapPin className="h-3.5 w-3.5 text-muted" aria-hidden />{incident.area}</p>
      <p className="text-xs text-muted">
        <span className="code">{formatTime(incident.createdAt)}</span> · {timeAgo(incident.createdAt, now)}
      </p>
      <div className="mt-1.5">
        <TriageChips incident={incident} />
      </div>
      <p className={`mt-1.5 text-xs font-bold ${incident.status === 'pending' ? 'text-sos' : 'text-muted'}`}>
        {incident.status === 'pending' && <span className="blink mr-1.5 inline-block h-2 w-2 rounded-full bg-sos" />}
        {INCIDENT_STATUS_LABEL[incident.status]}
        {incident.ambulanceId && ` · ${incident.ambulanceId}`}
      </p>
    </button>
  );
}

export default function RequestQueue() {
  const s = useSim();
  const open = s.incidents.filter(isOpen).sort((a, b) => b.createdAt - a.createdAt);
  const closed = s.incidents.filter((i) => !isOpen(i));

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <p className="font-semibold text-ink">Incoming requests</p>
        <span className="rounded-full bg-hover px-2 text-sm font-bold text-muted">{open.length}</span>
      </div>
      <div className="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
        {open.length === 0 && (
          <div className="p-6 text-center text-sm text-muted">
            <p className="mt-2 font-semibold">No active requests</p>
            <p className="mt-1">Send an SOS from the Patient app, trigger the Crash device, or press Run demo.</p>
          </div>
        )}
        {open.map((i) => (
          <QueueItem key={i.id} incident={i} selected={s.dispatch.incidentId === i.id} now={s.now} />
        ))}
      </div>
      {closed.length > 0 && (
        <p className="border-t border-line px-4 py-2 text-xs text-muted">{closed.length} closed today</p>
      )}
    </div>
  );
}
