/* Large status buttons. "On scene" and "At hospital" also switch automatically. */
import { Ambulance as AmbulanceIcon, Hospital, MapPin, SprayCan, type LucideIcon } from 'lucide-react';
import type { AmbStatus, Ambulance } from '../../store/types';
import { changeStatus } from '../../store/actions';
import { ARRIVE_HOSPITAL_M, ARRIVE_SCENE_M } from '../../store/selectors';
import { STATUS_META } from '../../lib/status';

const BUTTONS: { status: AmbStatus; label: string; icon: LucideIcon }[] = [
  { status: 'on_scene', label: 'On scene', icon: MapPin },
  { status: 'transporting', label: 'Transporting', icon: AmbulanceIcon },
  { status: 'at_hospital', label: 'At hospital', icon: Hospital },
  { status: 'cleaning', label: 'Handover done · Cleaning', icon: SprayCan },
];

export default function StatusButtons({ amb }: { amb: Ambulance }) {
  return (
    <div className="border-b border-line p-4">
      <p className="mb-2 text-xs font-semibold text-muted">Status</p>
      <div className="grid grid-cols-2 gap-2">
        {BUTTONS.map((b) => {
          const active = amb.status === b.status;
          const needsHospital = b.status === 'transporting' && !amb.hospitalId;
          return (
            <button
              key={b.status}
              disabled={active || needsHospital}
              onClick={() => changeStatus(amb.id, b.status)}
              style={active ? { background: STATUS_META[b.status].color } : undefined}
              className={`flex h-16 items-center justify-center gap-2 rounded-lg px-2 text-[15px] font-semibold leading-tight transition ${
                active ? 'text-white shadow-sm' : 'bg-hover text-ink hover:bg-track disabled:opacity-40'
              }`}
            >
              <b.icon className="h-5 w-5 shrink-0" aria-hidden />
              {b.label}
            </button>
          );
        })}
      </div>
      {!amb.hospitalId && <p className="mt-2 text-xs text-muted">Choose a destination hospital below to start transporting.</p>}
      <p className="mt-2 text-[11px] text-muted">
        Automatic: “On scene” within {ARRIVE_SCENE_M} m of the patient, “At hospital” within {ARRIVE_HOSPITAL_M} m of the hospital.
      </p>
    </div>
  );
}
