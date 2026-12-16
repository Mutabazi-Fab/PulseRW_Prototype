/* Where each emergency contact is when an alert arrives (simulated GPS).
   Contacts are matched by phone number. A contact added later in the
   profile wizard gets one of the Kigali neighbourhoods instead. */
import type { LatLng } from '../store/types';
import { PLACES } from './places';

const HOMES: Record<string, LatLng> = {
  '+250 788 000 201': [-1.9446, 30.0912], // Jean Bosco Uwase (Aline's brother) – Kacyiru, ~1.3 km from the crash site
  '+250 788 000 202': [-1.956, 30.111], // Marie Mukeshimana – Remera
  '+250 788 000 203': [-1.917, 30.065], // Eric Habimana – Gisozi
  '+250 788 000 204': [-1.985, 30.103], // Paul Niyonzima – Kicukiro
};

export function contactHome(phone: string): LatLng {
  if (HOMES[phone]) return HOMES[phone];
  const digits = phone.replace(/\D/g, '');
  const n = digits.split('').reduce((sum, d) => sum + Number(d), 0);
  return PLACES[n % PLACES.length].pos;
}
