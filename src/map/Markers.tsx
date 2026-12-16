/* Reusable map markers: ambulances, routes, incidents, hospitals, people, family. */
import { Marker, Polyline, Tooltip } from 'react-leaflet';
import type { Ambulance, Hospital, Incident, LatLng } from '../store/types';
import { isLocationUnknown } from '../store/selectors';
import { STATUS_META, UNKNOWN_META } from '../lib/status';
import { priorityOf } from '../lib/triage';
import { ambulanceIcon, contactIcon, hospitalIcon, incidentIcon, personIcon } from './icons';

export function AmbulanceMarker({ amb, now, selected = false, onClick }: { amb: Ambulance; now: number; selected?: boolean; onClick?: () => void }) {
  const unknown = isLocationUnknown(amb, now);
  const meta = unknown ? UNKNOWN_META : STATUS_META[amb.status];
  return (
    <Marker
      position={amb.pos}
      icon={ambulanceIcon(amb.id, meta.mapColor, unknown, selected)}
      zIndexOffset={selected ? 1000 : 500}
      eventHandlers={onClick ? { click: onClick } : {}}
    >
      <Tooltip direction="top" offset={[0, -12]}>
        {amb.id} · {meta.label}
      </Tooltip>
    </Marker>
  );
}

export function RouteLine({ amb }: { amb: Ambulance }) {
  if (amb.route.length === 0) return null;
  return (
    <Polyline
      positions={[amb.pos, ...amb.route]}
      pathOptions={{ color: STATUS_META[amb.status].mapColor, weight: 5, opacity: 0.75, lineCap: 'round' }}
    />
  );
}

export function IncidentMarker({ incident, selected = false, onClick }: { incident: Incident; selected?: boolean; onClick?: () => void }) {
  const kind = incident.source === 'crash_device' ? 'crash' : 'sos';
  return (
    <Marker
      position={incident.location}
      icon={incidentIcon(kind, priorityOf(incident), selected)}
      zIndexOffset={selected ? 900 : 400}
      eventHandlers={onClick ? { click: onClick } : {}}
    >
      <Tooltip direction="top" offset={[0, -14]}>
        #{incident.number} · {kind === 'crash' ? 'Possible accident' : 'SOS'} · {incident.area}
      </Tooltip>
    </Marker>
  );
}

export function HospitalMarker({ hospital, highlight = false }: { hospital: Hospital; highlight?: boolean }) {
  return (
    <Marker position={hospital.pos} icon={hospitalIcon(highlight)}>
      <Tooltip direction="top" offset={[0, -10]}>
        {hospital.name}
      </Tooltip>
    </Marker>
  );
}

export function PersonMarker({ pos, big = false, label }: { pos: LatLng; big?: boolean; label?: string }) {
  return (
    <Marker position={pos} icon={personIcon(big)} zIndexOffset={800}>
      {label && (
        <Tooltip direction="top" offset={[0, -10]} permanent={big}>
          {label}
        </Tooltip>
      )}
    </Marker>
  );
}

export function ContactMarker({ name, pos, label }: { name: string; pos: LatLng; label?: string }) {
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  return (
    <Marker position={pos} icon={contactIcon(initials)} zIndexOffset={700}>
      <Tooltip direction="top" offset={[0, -14]}>
        {label ?? name}
      </Tooltip>
    </Marker>
  );
}
