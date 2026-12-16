/* Eight simulated ambulances placed around Kigali. */
import type { Ambulance, AmbStatus, LatLng } from '../store/types';

interface Seed {
  id: string;
  plate: string;
  base: string;
  pos: LatLng;
  status: AmbStatus;
  crew: string[];
  gpsLost?: boolean;
}

const SEEDS: Seed[] = [
  { id: 'AMB-01', plate: 'RAD 101 A', base: 'Nyamirambo', pos: [-1.979, 30.044], status: 'available', crew: ['Eric N.', 'Diane U.'] },
  { id: 'AMB-02', plate: 'RAD 102 A', base: 'Kimironko', pos: [-1.948, 30.125], status: 'available', crew: ['Patrick M.', 'Josiane K.'] },
  { id: 'AMB-03', plate: 'RAD 103 A', base: 'Gikondo', pos: [-1.975, 30.078], status: 'available', crew: ['Olivier H.', 'Claudine M.'] },
  { id: 'AMB-04', plate: 'RAD 104 A', base: 'Kimihurura', pos: [-1.948, 30.092], status: 'cleaning', crew: ['Samuel R.', 'Aimée I.'] },
  { id: 'AMB-05', plate: 'RAD 105 A', base: 'Nyabugogo', pos: [-1.939, 30.045], status: 'available', crew: ['Innocent B.', 'Sandrine N.'] },
  { id: 'AMB-06', plate: 'RAD 106 A', base: 'Kanombe', pos: [-1.968, 30.14], status: 'available', crew: ['Thierry G.', 'Alice M.'] },
  // AMB-07 has lost GPS: it will show as "Location unknown"
  { id: 'AMB-07', plate: 'RAD 107 A', base: 'Kagugu', pos: [-1.912, 30.088], status: 'available', crew: ['David K.', 'Yvonne U.'], gpsLost: true },
  { id: 'AMB-08', plate: 'RAD 108 A', base: 'Kibagabaga', pos: [-1.93, 30.11], status: 'out_of_service', crew: ['Fabrice T.', 'Ange M.'] },
];

export function seedAmbulances(now: number): Ambulance[] {
  return SEEDS.map((s) => ({
    id: s.id,
    plate: s.plate,
    base: s.base,
    crew: s.crew,
    pos: s.pos,
    status: s.status,
    gpsLost: !!s.gpsLost,
    // the lost one last pinged 2.5 minutes ago
    lastUpdate: s.gpsLost ? now - 150_000 : now,
    route: [],
    legId: 0,
  }));
}
