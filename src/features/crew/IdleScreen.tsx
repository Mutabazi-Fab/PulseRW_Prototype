/* No job: show the ambulance on the map and let the crew mark "Ready" after cleaning. */
import { useSim } from '../../store/store';
import type { Ambulance } from '../../store/types';
import { changeStatus } from '../../store/actions';
import BaseMap, { FitView } from '../../map/BaseMap';
import { AmbulanceMarker, HospitalMarker } from '../../map/Markers';

export default function IdleScreen({ amb }: { amb: Ambulance }) {
  const s = useSim();

  return (
    <div className="grid h-full grid-cols-[1fr_380px]">
      <div className="relative">
        <BaseMap center={amb.pos} zoom={14}>
          {s.hospitals.map((h) => (
            <HospitalMarker key={h.id} hospital={h} />
          ))}
          <AmbulanceMarker amb={amb} now={s.now} selected />
          <FitView points={[amb.pos]} watchKey={`idle-${amb.id}`} maxZoom={14} />
        </BaseMap>
      </div>
      <div className="flex flex-col justify-center gap-4 border-l border-line bg-panel p-6">
        {amb.status === 'cleaning' ? (
          <>
            <p className="text-2xl font-semibold text-ink">Cleaning the ambulance</p>
            <p className="text-muted">When the ambulance is clean and restocked, mark it ready for the next job.</p>
            <button onClick={() => changeStatus(amb.id, 'available')} className="h-20 rounded-lg bg-ok text-2xl font-bold text-white shadow-sm">
              Ready
            </button>
          </>
        ) : amb.status === 'out_of_service' ? (
          <>
            <p className="text-2xl font-semibold text-ink">Out of service</p>
            <p className="text-muted">This ambulance will not receive jobs.</p>
            <button onClick={() => changeStatus(amb.id, 'available')} className="h-16 rounded-lg border-2 border-ok text-xl font-bold text-ok">
              Back in service
            </button>
          </>
        ) : (
          <>
            <p className="text-2xl font-semibold text-ink">Waiting for a job…</p>
            <p className="text-muted">You will hear an alert when dispatch assigns you a request.</p>
            <div className="flex items-center gap-3 rounded-lg bg-ok-soft p-4 ring-1 ring-ok/30">
              <span className="blink h-3 w-3 rounded-full bg-ok" />
              <p className="font-semibold text-ok">Available · GPS sending position</p>
            </div>
            <button onClick={() => changeStatus(amb.id, 'out_of_service')} className="h-12 rounded-xl border-2 border-line font-semibold text-muted">
              Go out of service
            </button>
          </>
        )}
      </div>
    </div>
  );
}
