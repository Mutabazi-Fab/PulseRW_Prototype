/* =====================================================================
   The 3 nearest AVAILABLE ambulances, with distance, ETA and "Assign".
   The list is a snapshot taken when the request is opened (like a real
   screen that another dispatcher may make out of date). If you assign
   an ambulance that was taken in the meantime, the lock refuses it and
   the next nearest one is suggested.
   ===================================================================== */
import { useState } from 'react';
import { Ban, RefreshCw } from 'lucide-react';
import { getState, useSim } from '../../store/store';
import type { Incident } from '../../store/types';
import { findAmb, nearestAvailable, type Suggestion } from '../../store/selectors';
import { assignAmbulance, type AssignResult } from '../../store/actions';
import { formatDistance, formatEta, formatTime } from '../../lib/geo';
import { STATUS_META } from '../../lib/status';
import { playChime } from '../../lib/sound';

interface Snapshot {
  at: number;
  list: Suggestion[];
}

/** Lists are remembered per request until "Refresh", like a screen opened earlier. */
const snapshots = new Map<string, Snapshot>();

function snapshot(incident: Incident): Snapshot {
  const snap = { at: Date.now(), list: nearestAvailable(getState(), incident.location, 3) };
  snapshots.set(`${incident.id}@${incident.createdAt}`, snap); // ids repeat after Reset
  return snap;
}

export default function AssignBox({ incident }: { incident: Incident }) {
  const s = useSim();
  const [snap, setSnap] = useState(() => snapshots.get(`${incident.id}@${incident.createdAt}`) ?? snapshot(incident));
  const [result, setResult] = useState<AssignResult | null>(null);

  const assign = (ambId: string) => {
    const r = assignAmbulance(incident.id, ambId);
    setResult(r);
    if (r.ok) playChime();
  };

  const refresh = () => {
    setSnap(snapshot(incident));
    setResult(null);
  };

  return (
    <div className="px-4 py-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-semibold text-muted">Nearest available ambulances</p>
        <button onClick={refresh} className="flex items-center gap-1 text-xs font-semibold text-accent-strong hover:underline">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden />
          Refresh
        </button>
      </div>
      <p className="mb-2 text-[11px] text-muted">
        List from {formatTime(snap.at)} · excludes busy ambulances and those with unknown location
      </p>

      {snap.list.length === 0 && <p className="rounded-lg bg-warn-soft p-3 text-sm text-warn">No ambulance available right now.</p>}

      <div className="space-y-2">
        {snap.list.map((sug, index) => {
          const live = findAmb(s, sug.amb.id);
          const taken = live && (live.status !== 'available' || live.incidentId);
          return (
            <div key={sug.amb.id} className={`rounded-xl p-3 ring-1 ${index === 0 ? 'bg-ok-soft ring-ok/40' : 'bg-panel ring-line'}`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-ink">
                    <span className="code">{sug.amb.id}</span>
                    {index === 0 && <span className="ml-2 rounded bg-ok px-1.5 py-0.5 text-[10px] font-bold text-panel">NEAREST</span>}
                  </p>
                  <p className="text-sm text-muted">
                    {formatDistance(sug.distM)} · ETA ~{formatEta(sug.etaSec)} · base {sug.amb.base}
                  </p>
                  {taken && live && (
                    <p className="text-xs font-semibold text-sos">Now {STATUS_META[live.status].label.toLowerCase()} – list out of date</p>
                  )}
                </div>
                <button onClick={() => assign(sug.amb.id)} className="h-10 shrink-0 rounded-lg bg-accent-fill px-4 text-sm font-bold text-on-accent shadow hover:bg-accent-fill-hover">
                  Assign
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {result && !result.ok && (
        <div className="slide-up mt-3 rounded-xl bg-sos-soft p-3 ring-1 ring-sos/25">
          <p className="flex items-center gap-1.5 text-sm font-bold text-sos"><Ban className="h-4 w-4" aria-hidden />Could not assign</p>
          <p className="mt-0.5 text-sm text-sos">{result.message}</p>
          {result.next ? (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-panel p-2">
              <p className="text-sm text-ink">
                Next nearest: <span className="font-bold">{result.next.amb.id}</span> · {formatDistance(result.next.distM)} · ~{formatEta(result.next.etaSec)}
              </p>
              <button onClick={() => result.next && assign(result.next.amb.id)} className="h-9 shrink-0 rounded-lg bg-accent-fill px-3 text-sm font-bold text-on-accent">
                Assign {result.next.amb.id}
              </button>
            </div>
          ) : (
            <p className="mt-1 text-sm text-sos">No other ambulance is available.</p>
          )}
        </div>
      )}
    </div>
  );
}
