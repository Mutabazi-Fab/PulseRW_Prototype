/* Choose the destination hospital (sorted by distance). */
import { useSim } from '../../store/store';
import type { Ambulance } from '../../store/types';
import { hospitalsByDistance } from '../../store/selectors';
import { setDestination } from '../../store/actions';
import { formatDistance } from '../../lib/geo';

export default function HospitalPicker({ amb }: { amb: Ambulance }) {
  const s = useSim();
  const list = hospitalsByDistance(s, amb.pos);

  return (
    <div className="border-b border-line p-4">
      <p className="mb-2 text-xs font-semibold text-muted">Destination hospital</p>
      <div className="space-y-1.5">
        {list.map(({ hospital, distM }) => {
          const chosen = amb.hospitalId === hospital.id;
          return (
            <button
              key={hospital.id}
              onClick={() => setDestination(amb.id, hospital.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left ring-1 ${
                chosen ? 'bg-accent-fill text-on-accent ring-accent' : 'bg-panel text-ink ring-line hover:bg-hover'
              }`}
            >
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md text-sm font-bold ${chosen ? 'bg-panel text-accent-strong' : 'bg-accent-soft text-accent-strong'}`}>H</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{hospital.name}</span>
                <span className={`block text-xs ${chosen ? 'text-on-accent/80' : 'text-muted'}`}>{hospital.services}</span>
              </span>
              <span className="text-sm font-bold">{formatDistance(distM)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
