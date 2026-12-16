/* Past requests shown in the patient's History tab (fictional). */
import type { PastRequest } from '../store/types';

const DAY = 24 * 60 * 60 * 1000;

export function seedPastRequests(now: number): PastRequest[] {
  return [
    {
      id: 'past-1', patientId: 'p-aline', date: now - 210 * DAY, area: 'Nyamirambo', source: 'app_sos',
      forSomeoneElse: false, ambulanceId: 'AMB-02', responseMin: 11, hospital: 'Nyarugenge Hills General Hospital',
    },
    {
      id: 'past-2', patientId: 'p-jean', date: now - 64 * DAY, area: 'Kacyiru', source: 'app_sos',
      forSomeoneElse: false, ambulanceId: 'AMB-05', responseMin: 9, hospital: 'Kacyiru Heights Medical Centre',
    },
    {
      id: 'past-3', patientId: 'p-jean', date: now - 300 * DAY, area: 'Remera', source: 'bystander',
      forSomeoneElse: true, ambulanceId: 'AMB-06', responseMin: 14,
    },
    {
      id: 'past-4', patientId: 'p-grace', date: now - 95 * DAY, area: 'Kicukiro', source: 'app_sos',
      forSomeoneElse: false, ambulanceId: 'AMB-01', responseMin: 8, hospital: 'Kicukiro Riverside Hospital',
    },
  ];
}
