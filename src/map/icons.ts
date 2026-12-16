/* Leaflet marker icons (HTML-based, cached so they are not rebuilt every second). */
import L from 'leaflet';
import type { Priority } from '../store/types';
import './markers.css';

const cache = new Map<string, L.DivIcon>();

function cached(key: string, make: () => L.DivIconOptions): L.DivIcon {
  let icon = cache.get(key);
  if (!icon) {
    icon = L.divIcon({ className: 'pm-icon', ...make() });
    cache.set(key, icon);
  }
  return icon;
}

const AMB_SVG = (color: string) =>
  `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
    <path fill="#fff" d="M1 6h13v11H1zM14 9h5l4 4v4h-9z"/>
    <path fill="${color}" d="M6.5 8h2v2.5H11v2H8.5V15h-2v-2.5H4v-2h2.5z"/>
    <circle cx="5.5" cy="18" r="2" fill="#fff"/><circle cx="18" cy="18" r="2" fill="#fff"/>
  </svg>`;

export const ambulanceIcon = (id: string, color: string, unknown: boolean, selected: boolean) =>
  cached(`amb-${id}-${color}-${unknown}-${selected}`, () => ({
    html: `<div class="pm-amb ${unknown ? 'unknown' : ''} ${selected ? 'selected' : ''}" style="--c:${color}">
      ${AMB_SVG(unknown ? '#4a5361' : color)}<span>${id.replace('AMB-', 'A')}</span>${unknown ? '<b>?</b>' : ''}
    </div>`,
    iconSize: [70, 24],
    iconAnchor: [35, 12],
  }));

export const incidentIcon = (kind: 'sos' | 'crash', priority: Priority, selected: boolean) =>
  cached(`inc-${kind}-${priority}-${selected}`, () =>
    kind === 'crash'
      ? {
          html: `<div class="pm-crash ${selected ? 'selected' : ''}"><span>!</span></div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        }
      : {
          html: `<div class="pm-inc ${priority} ${selected ? 'selected' : ''}"></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        },
  );

export const hospitalIcon = (highlight: boolean) =>
  cached(`hosp-${highlight}`, () => ({
    html: `<div class="pm-hosp ${highlight ? 'hl' : ''}">H</div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  }));

/** Blue dot = me; big red dot = the emergency location. */
export const personIcon = (big = false) =>
  cached(`me-${big}`, () => ({
    html: `<div class="pm-me ${big ? 'big' : ''}"></div>`,
    iconSize: big ? [22, 22] : [18, 18],
    iconAnchor: big ? [11, 11] : [9, 9],
  }));

/** A family member (emergency contact): round badge with their initials. */
export const contactIcon = (initials: string) =>
  cached(`contact-${initials}`, () => ({
    html: `<div class="pm-contact">${initials}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  }));
