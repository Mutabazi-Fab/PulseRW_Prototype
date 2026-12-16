/* Job screen: summary at the top, route map with ETA, status buttons, hospital, profile. */
import { UsersRound } from 'lucide-react';
import { useSim } from '../../store/store';
import type { Ambulance, Incident } from '../../store/types';
import { alertsFor, etaSec, findHospital, findPatient, isMoving, remainingM } from '../../store/selectors';
import { crewSummary } from '../../lib/summary';
import { priorityOf } from '../../lib/triage';
import { formatClock, formatDistance } from '../../lib/geo';
import { PriorityTag, SourceTag } from '../../components/Badges';
import BaseMap, { FitView } from '../../map/BaseMap';
import { AmbulanceMarker, ContactMarker, HospitalMarker, IncidentMarker, RouteLine } from '../../map/Markers';
import StatusButtons from './StatusButtons';
import HospitalPicker from './HospitalPicker';
import PatientProfileCard from './PatientProfileCard';
import { useFamilyLine } from './useFamilyLine';

export default function JobScreen({ amb, incident }: { amb: Ambulance; incident: Incident }) {
  const s = useSim();
  const patient = findPatient(s, incident.patientId);
  const hospital = findHospital(s, amb.hospitalId);
  const toHospital = amb.status === 'transporting';
  const target = toHospital && hospital ? hospital.pos : incident.location;
  const family = useFamilyLine(incident);
  const helpers = toHospital ? [] : alertsFor(s, incident.id).filter((a) => a.status === 'coming' || a.status === 'arrived');

  return (
    <div className="flex h-full flex-col">
      {/* AI-style summary (template) */}
      <div className="shrink-0 border-b border-accent/40 bg-accent-soft px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="rounded bg-accent-fill px-1.5 py-0.5 text-[10px] font-bold text-on-accent">Summary</span>
          <span className="font-bold text-ink">Request <span className="code">#{incident.number}</span></span>
          <PriorityTag priority={priorityOf(incident)} />
          <SourceTag source={incident.source} />
        </div>
        <p className="mt-1 text-xl font-bold leading-snug text-accent-strong">{crewSummary(incident, patient, s.now)}</p>
        {family && !toHospital && (
          <p className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-ok-soft px-2 py-0.5 text-sm font-semibold text-ok">
            <UsersRound className="h-4 w-4" aria-hidden />
            {family}
          </p>
        )}
        <p className="text-[11px] text-muted">Generated from the self-reported profile and the caller’s triage answers – check on scene.</p>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[1fr_400px]">
        {/* Map */}
        <div className="relative">
          <BaseMap center={amb.pos} zoom={14}>
            {s.hospitals.map((h) => (
              <HospitalMarker key={h.id} hospital={h} highlight={h.id === amb.hospitalId} />
            ))}
            <RouteLine amb={amb} />
            <IncidentMarker incident={incident} />
            {helpers.map((a) => (
              <ContactMarker key={a.id} name={a.contactName} pos={a.pos} label={`${a.contactName} · family`} />
            ))}
            <AmbulanceMarker amb={amb} now={s.now} selected />
            <FitView points={[amb.pos, target]} watchKey={`${incident.id}-${amb.status}-${amb.hospitalId ?? ''}`} />
          </BaseMap>
          <div className="absolute left-3 top-3 z-[1000] rounded-lg bg-panel/95 px-4 py-2 shadow-sm ring-1 ring-line">
            <p className="text-xs font-bold text-muted">
              {toHospital ? `To ${hospital?.short ?? 'hospital'}` : amb.status === 'dispatched' ? 'To patient' : 'Status'}
            </p>
            {isMoving(amb) ? (
              <p className="code text-3xl font-bold text-ink">
                {formatClock(etaSec(amb, s))} <span className="text-base font-semibold text-muted">· {formatDistance(remainingM(amb))}</span>
              </p>
            ) : (
              <p className="text-xl font-semibold text-ink">
                {amb.status === 'on_scene' ? 'On scene' : amb.status === 'at_hospital' ? 'At hospital' : 'Stopped'}
              </p>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="overflow-y-auto border-l border-line bg-panel">
          <StatusButtons amb={amb} />
          <HospitalPicker amb={amb} />
          <PatientProfileCard patient={patient} incident={incident} />
        </div>
      </div>
    </div>
  );
}
