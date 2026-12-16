/* Full map of Kigali: ambulances coloured by status, incidents, hospitals, legend. */
import { useSim } from '../../store/store';
import { findIncident, isOpen } from '../../store/selectors';
import { selectAmbulance, selectIncident } from '../../store/actions';
import { AMB_STATUSES, STATUS_META, UNKNOWN_META } from '../../lib/status';
import BaseMap, { FitView } from '../../map/BaseMap';
import { AmbulanceMarker, ContactMarker, HospitalMarker, IncidentMarker, RouteLine } from '../../map/Markers';

function Legend() {
  return (
    <div className="pointer-events-auto absolute bottom-4 left-4 z-[1000] rounded-xl bg-panel/95 p-3 text-xs shadow-sm ring-1 ring-line">
      <p className="mb-1.5 font-semibold text-muted">Legend</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
        {AMB_STATUSES.map((st) => (
          <span key={st} className="flex items-center gap-1.5 font-medium text-ink">
            <span className="h-3 w-3 rounded-full" style={{ background: STATUS_META[st].mapColor }} />
            {STATUS_META[st].label}
          </span>
        ))}
        <span className="flex items-center gap-1.5 font-medium text-ink">
          <span className="h-3 w-3 rounded-full border border-dashed border-muted" style={{ background: UNKNOWN_META.mapColor }} />
          Location unknown
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-2 font-medium text-ink">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-sos ring-2 ring-panel" /> SOS request
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rotate-45 rounded-sm border-2 border-yellow-300 bg-sos" /> Crash device
        </span>
        <span className="flex items-center gap-1.5">
          <span className="grid h-3.5 w-3.5 place-items-center rounded border border-accent text-[9px] font-bold text-accent-strong">H</span> Hospital
        </span>
      </div>
    </div>
  );
}

export default function DispatchMap() {
  const s = useSim();
  const selected = findIncident(s, s.dispatch.incidentId);
  const open = s.incidents.filter(isOpen);
  const helpers = s.contactAlerts.filter(
    (a) => (a.status === 'coming' || a.status === 'arrived') && open.some((i) => i.id === a.incidentId),
  );

  return (
    <>
      <BaseMap zoom={13}>
        {s.hospitals.map((h) => (
          <HospitalMarker key={h.id} hospital={h} />
        ))}
        {s.ambulances.map((a) => (
          <RouteLine key={`r-${a.id}`} amb={a} />
        ))}
        {open.map((i) => (
          <IncidentMarker key={i.id} incident={i} selected={i.id === selected?.id} onClick={() => selectIncident(i.id)} />
        ))}
        {helpers.map((a) => (
          <ContactMarker key={a.id} name={a.contactName} pos={a.pos} label={`${a.contactName} · family, ${a.status === 'arrived' ? 'on scene' : 'on the way'}`} />
        ))}
        {s.ambulances.map((a) => (
          <AmbulanceMarker
            key={a.id}
            amb={a}
            now={s.now}
            selected={a.id === s.dispatch.ambulanceId || a.id === selected?.ambulanceId}
            onClick={() => {
              selectIncident(null);
              selectAmbulance(a.id);
            }}
          />
        ))}
        {selected && <FitView points={[selected.location]} watchKey={selected.id} maxZoom={14} />}
      </BaseMap>
      <Legend />
    </>
  );
}
