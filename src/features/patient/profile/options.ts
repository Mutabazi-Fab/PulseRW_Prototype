/* Chip options for the medical profile, and an empty profile for new users. */
import type { Insurance, PatientProfile, Severity } from '../../../store/types';
import { HOSPITALS } from '../../../data/hospitals';

export const SEXES = ['Female', 'Male'] as const;
export const RELATIONSHIPS = ['Mother', 'Father', 'Spouse', 'Sister', 'Brother', 'Child', 'Friend', 'Other'];
export const INSURERS: Insurance[] = ['Mutuelle de Santé', 'RSSB', 'MMI', 'Private'];
export const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', "Don't know"];
export const SEVERITIES: Severity[] = ['Mild', 'Moderate', 'Severe'];

export const ALLERGY_OPTIONS = ['Penicillin', 'Sulfa drugs', 'Aspirin', 'Ibuprofen', 'Peanuts', 'Eggs', 'Latex', 'Bee stings'];

export const CONDITION_OPTIONS = [
  'Diabetes', 'Hypertension', 'Asthma', 'Epilepsy', 'Anaemia',
  'Sickle cell', 'Heart disease', 'Kidney disease',
];

export const MEDICINE_OPTIONS = [
  'Warfarin (blood thinner)', 'Aspirin (blood thinner)', 'Insulin', 'Metformin', 'Amlodipine',
  'Salbutamol inhaler', 'Anti-epileptic medicine', 'Antiretrovirals (ARVs)', 'Iron supplements', 'Hydroxyurea',
];

export const HISTORY_OPTIONS = [
  'Road accident', 'Fracture', 'Head injury', 'Caesarean section', 'Appendix surgery', 'Heart surgery',
];

export const IMPLANT_OPTIONS = ['Pacemaker', 'Heart valve', 'Metal plates / screws', 'Hip or knee replacement', 'Insulin pump'];

export const DISABILITY_OPTIONS = ['Hearing', 'Vision', 'Physical / mobility', 'Speech', 'Intellectual'];

export const HOSPITAL_OPTIONS = [...HOSPITALS.map((h) => h.name), 'No usual hospital'];

/** Add the value if missing, remove it if present. */
export function toggleIn<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

/** Options + anything the user typed themselves, without duplicates. */
export const withCustom = (options: string[], selected: string[]) => [...new Set([...options, ...selected])];

export function emptyProfile(fullName: string, phone: string): PatientProfile {
  return {
    id: `p-${Date.now()}`,
    fullName,
    photo: '',
    dob: '',
    sex: '',
    phone,
    language: 'en',
    contacts: [],
    insurance: '',
    memberNumber: '',
    bloodType: '',
    bloodConfirmed: false,
    allergies: [],
    conditions: [],
    medicines: [],
    history: [],
    implants: [],
    pregnant: false,
    disabilities: [],
    usualHospital: '',
    updatedAt: Date.now(),
  };
}
