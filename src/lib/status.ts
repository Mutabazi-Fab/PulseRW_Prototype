/* =====================================================================
   Labels and colours for statuses, sources and priorities.
   Colours come from styles/tokens.css. Red = SOS / critical only.
   ===================================================================== */
import { Gauge, Smartphone, User, type LucideIcon } from 'lucide-react';
import type { AmbStatus, IncidentStatus, Priority, Source } from '../store/types';

interface StatusMeta {
  label: string;
  color: string; // follows the theme (badges, buttons)
  mapColor: string; // fixed light-theme colour for map markers and the legend
  badge: string; // Tailwind classes used in lists
}

// Colours from styles/tokens.css (--status-*). The map itself is always light,
// so markers use the fixed light colour. Class names are written out in full
// because Tailwind only generates classes it can find in the source.
export const STATUS_META: Record<AmbStatus, StatusMeta> = {
  available: { label: 'Available', color: 'var(--status-available)', mapColor: '#1e7b3c', badge: 'bg-st-available-bg text-st-available ring-st-available/30' },
  dispatched: { label: 'Dispatched', color: 'var(--status-dispatched)', mapColor: '#1b5fc2', badge: 'bg-st-dispatched-bg text-st-dispatched ring-st-dispatched/30' },
  on_scene: { label: 'On scene', color: 'var(--status-onscene)', mapColor: '#a84f08', badge: 'bg-st-onscene-bg text-st-onscene ring-st-onscene/30' },
  transporting: { label: 'Transporting', color: 'var(--status-transporting)', mapColor: '#0d6d78', badge: 'bg-st-transporting-bg text-st-transporting ring-st-transporting/30' },
  at_hospital: { label: 'At hospital', color: 'var(--status-hospital)', mapColor: '#6a3fa3', badge: 'bg-st-hospital-bg text-st-hospital ring-st-hospital/30' },
  cleaning: { label: 'Cleaning', color: 'var(--status-cleaning)', mapColor: '#73562a', badge: 'bg-st-cleaning-bg text-st-cleaning ring-st-cleaning/30' },
  out_of_service: { label: 'Out of service', color: 'var(--status-offline)', mapColor: '#4a5361', badge: 'bg-st-offline-bg text-st-offline ring-st-offline/30' },
};

// Same colours as out of service; the dashed outline and "?" tell them apart.
export const UNKNOWN_META: StatusMeta = { ...STATUS_META.out_of_service, label: 'Location unknown' };

export const AMB_STATUSES = Object.keys(STATUS_META) as AmbStatus[];

export const SOURCE_META: Record<Source, { label: string; icon: LucideIcon }> = {
  app_sos: { label: 'App SOS', icon: Smartphone },
  bystander: { label: 'Bystander', icon: User },
  crash_device: { label: 'Crash device', icon: Gauge },
};

export const PRIORITY_META: Record<Priority, { label: string; badge: string }> = {
  high: { label: 'High', badge: 'bg-pr-high-bg text-pr-high ring-1 ring-pr-high/30' },
  medium: { label: 'Medium', badge: 'bg-pr-medium-bg text-pr-medium ring-1 ring-pr-medium/30' },
  low: { label: 'Low', badge: 'bg-pr-low-bg text-pr-low ring-1 ring-pr-low/30' },
};

export const INCIDENT_STATUS_LABEL: Record<IncidentStatus, string> = {
  pending: 'Waiting for ambulance',
  assigned: 'Ambulance on the way',
  on_scene: 'Crew on scene',
  transporting: 'Transporting to hospital',
  at_hospital: 'At hospital',
  closed: 'Closed',
};
