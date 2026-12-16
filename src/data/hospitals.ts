/* Five FICTIONAL hospitals in Kigali (names and locations are made up). */
import type { Hospital } from '../store/types';

export const HOSPITALS: Hospital[] = [
  {
    id: 'h1',
    name: 'Nyarugenge Hills General Hospital',
    short: 'Nyarugenge Hills',
    pos: [-1.948, 30.06],
    services: 'Trauma, surgery, maternity',
  },
  {
    id: 'h2',
    name: 'Kacyiru Heights Medical Centre',
    short: 'Kacyiru Heights',
    pos: [-1.933, 30.093],
    services: 'Emergency, cardiology',
  },
  {
    id: 'h3',
    name: 'Remera Valley Hospital',
    short: 'Remera Valley',
    pos: [-1.959, 30.116],
    services: 'Emergency, orthopaedics',
  },
  {
    id: 'h4',
    name: 'Kicukiro Riverside Hospital',
    short: 'Kicukiro Riverside',
    pos: [-1.988, 30.098],
    services: 'Maternity, paediatrics',
  },
  {
    id: 'h5',
    name: 'Gisozi Community Hospital',
    short: 'Gisozi Community',
    pos: [-1.92, 30.069],
    services: 'General care, burns unit',
  },
];
