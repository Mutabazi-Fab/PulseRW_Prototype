/* Kigali neighbourhoods used to give locations a readable name. */
import type { LatLng } from '../store/types';

export const KIGALI_CENTER: LatLng = [-1.9536, 30.0906];

export const PLACES: { name: string; pos: LatLng }[] = [
  { name: 'Nyarugenge (city centre)', pos: [-1.9441, 30.0619] },
  { name: 'Nyamirambo', pos: [-1.978, 30.044] },
  { name: 'Nyabugogo', pos: [-1.9385, 30.0455] },
  { name: 'Gikondo', pos: [-1.974, 30.079] },
  { name: 'Kimihurura', pos: [-1.95, 30.092] },
  { name: 'Kacyiru', pos: [-1.937, 30.087] },
  { name: 'Remera', pos: [-1.956, 30.111] },
  { name: 'Kimironko', pos: [-1.947, 30.126] },
  { name: 'Kicukiro', pos: [-1.985, 30.103] },
  { name: 'Kanombe', pos: [-1.969, 30.139] },
  { name: 'Gisozi', pos: [-1.917, 30.065] },
  { name: 'Kagugu', pos: [-1.911, 30.088] },
  { name: 'Kibagabaga', pos: [-1.929, 30.112] },
];

/** Where the crash device is (on KN 5 Rd, near the Kimihurura roundabout). */
export const CRASH_SITE: LatLng = [-1.9547, 30.0934];

/** Where a bystander stands during the demo (a few metres from the crash). */
export const BYSTANDER_SPOT: LatLng = [-1.955, 30.0938];

/** Simulated GPS position of the patient app user when nothing else is set. */
export const PATIENT_HOME_GPS: LatLng = [-1.9405, 30.086];
