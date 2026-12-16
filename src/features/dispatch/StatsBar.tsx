/* Stats: active incidents, available ambulances, average time to dispatch today. */
import { useSim } from '../../store/store';
import { isLocationUnknown, isOpen } from '../../store/selectors';
import { formatClock } from '../../lib/geo';
import PrototypeLabel from '../../components/PrototypeLabel';

function Stat({ label, value, tone = 'text-ink' }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-xl bg-panel px-4 py-1.5 ring-1 ring-line">
      <p className="text-[11px] font-semibold text-muted">{label}</p>
      <p className={`text-xl font-semibold leading-tight ${tone}`}>{value}</p>
    </div>
  );
}

export default function StatsBar() {
  const s = useSim();
  const active = s.incidents.filter(isOpen).length;
  const pending = s.incidents.filter((i) => i.status === 'pending').length;
  const available = s.ambulances.filter((a) => a.status === 'available' && !isLocationUnknown(a, s.now)).length;
  const avg = s.dispatchTimes.length ? s.dispatchTimes.reduce((a, b) => a + b, 0) / s.dispatchTimes.length : 0;

  return (
    <div className="flex shrink-0 items-center gap-3 border-b border-line bg-bg px-4 py-2">
      <div className="mr-2">
        <p className="text-lg font-semibold text-ink">Dispatch dashboard</p>
        <p className="text-xs text-muted">Kigali · {new Date(s.now).toLocaleTimeString()}</p>
      </div>
      <Stat label="Active incidents" value={String(active)} tone={active ? 'text-sos' : 'text-ink'} />
      <Stat label="Waiting" value={String(pending)} tone={pending ? 'text-warn' : 'text-ink'} />
      <Stat label="Available ambulances" value={`${available} / ${s.ambulances.length}`} tone="text-ok" />
      <Stat label="Avg. time to dispatch today" value={formatClock(avg)} />
      <PrototypeLabel className="ml-auto" />
    </div>
  );
}
