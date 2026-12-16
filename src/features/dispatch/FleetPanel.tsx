/* Right panel when no request is selected: all ambulances, status override, GPS state. */
import { Lock } from 'lucide-react';
import { useSim } from '../../store/store';
import type { AmbStatus } from '../../store/types';
import { findIncident, isLocationUnknown, STALE_MS } from '../../store/selectors';
import { changeStatus, selectAmbulance, setGpsLost } from '../../store/actions';
import { AMB_STATUSES, STATUS_META } from '../../lib/status';
import { formatClock } from '../../lib/geo';
import { StatusBadge } from '../../components/Badges';

export default function FleetPanel() {
  const s = useSim();

  return (
    <div>
      <div className="sticky top-0 z-10 border-b border-line bg-panel px-4 py-3">
        <p className="font-semibold text-ink">Fleet · {s.ambulances.length} ambulances</p>
        <p className="text-xs text-muted">Select a request on the left to assign an ambulance. You can override any status here.</p>
      </div>

      <div className="divide-y divide-line">
        {s.ambulances.map((a) => {
          const unknown = isLocationUnknown(a, s.now);
          const silentFor = (s.now - a.lastUpdate) / 1000;
          const job = findIncident(s, a.incidentId);
          const selected = s.dispatch.ambulanceId === a.id;
          return (
            <div
              key={a.id}
              onClick={() => selectAmbulance(selected ? null : a.id)}
              className={`cursor-pointer px-4 py-3 ${selected ? 'bg-accent-soft' : 'hover:bg-hover'}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="code font-semibold text-ink">{a.id}</p>
                <StatusBadge status={a.status} unknown={unknown} />
              </div>
              <p className="text-xs text-muted">
                {a.plate} · base {a.base} · {a.crew.join(', ')}
              </p>
              {job && <p className="mt-1 flex items-center gap-1 text-xs font-bold text-accent-strong"><Lock className="h-3 w-3" aria-hidden />On request #{job.number} ({job.area})</p>}

              <p className={`mt-1 text-xs ${unknown ? 'font-bold text-sos' : a.gpsLost ? 'font-semibold text-warn' : 'text-muted'}`}>
                {unknown
                  ? `Location unknown – no GPS update for ${formatClock(silentFor)}. Excluded from suggestions.`
                  : a.gpsLost
                    ? `GPS silent for ${formatClock(silentFor)} (flagged at ${formatClock(STALE_MS / 1000)})`
                    : 'GPS OK · updated just now'}
              </p>

              <div className="mt-2 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <select
                  value={a.status}
                  onChange={(e) => changeStatus(a.id, e.target.value as AmbStatus)}
                  className="h-8 flex-1 rounded-lg border border-line bg-panel px-2 text-sm"
                  aria-label={`Override status of ${a.id}`}
                >
                  {AMB_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      Override: {STATUS_META[st].label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setGpsLost(a.id, !a.gpsLost)}
                  className="h-8 rounded-lg border border-line px-2 text-xs font-semibold text-muted hover:bg-hover"
                >
                  {a.gpsLost ? 'Restore GPS' : 'Simulate GPS loss'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
