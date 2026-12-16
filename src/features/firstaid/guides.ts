/* =====================================================================
   First aid guide STRUCTURE: which animation each step shows and where
   the CPR metronome appears (`beat: true`, 100–120 per minute).
   The words (title, steps, captions) are in text/en.ts, text/fr.ts and
   text/rw.ts, in the same order as the steps here.
   Content is general first aid advice for a prototype – have it reviewed
   by a medical professional before any real use.
   ===================================================================== */

export type GuideId =
  | 'cpr-adult'
  | 'cpr-child'
  | 'cpr-baby'
  | 'bleeding'
  | 'recovery'
  | 'choking'
  | 'road'
  | 'burns'
  | 'seizure';

export type Art =
  | 'safety' | 'phone' | 'hands' | 'compress' | 'breaths' | 'press' | 'cloth' | 'warm'
  | 'recovery' | 'airway' | 'cough' | 'backblow' | 'thrust' | 'hazard' | 'still' | 'helmet'
  | 'water' | 'cover' | 'nope' | 'timer' | 'cushion';

export type Variant = 'adult' | 'child' | 'baby';

export interface StepShape {
  art: Art;
  variant?: Variant;
  beat?: boolean;
}

/** Order of the guides in the "First aid" tab. */
export const GUIDE_IDS: GuideId[] = ['cpr-adult', 'cpr-child', 'cpr-baby', 'bleeding', 'recovery', 'choking', 'road', 'burns', 'seizure'];

const CPR_END = (variant: Variant): StepShape[] => [
  { art: 'compress', variant, beat: true },
  { art: 'compress', variant, beat: true },
];

export const GUIDE_STEPS: Record<GuideId, StepShape[]> = {
  'cpr-adult': [{ art: 'safety' }, { art: 'phone' }, { art: 'hands' }, ...CPR_END('adult')],
  'cpr-child': [{ art: 'safety' }, { art: 'airway' }, { art: 'breaths' }, ...CPR_END('child')],
  'cpr-baby': [{ art: 'safety' }, { art: 'airway' }, { art: 'breaths' }, ...CPR_END('baby')],
  bleeding: [{ art: 'safety' }, { art: 'press' }, { art: 'cloth' }, { art: 'warm' }],
  recovery: [{ art: 'airway' }, { art: 'recovery' }, { art: 'airway' }, { art: 'timer' }],
  choking: [{ art: 'cough' }, { art: 'backblow' }, { art: 'thrust' }, { art: 'compress', variant: 'adult' }],
  road: [{ art: 'hazard' }, { art: 'still' }, { art: 'helmet' }, { art: 'press' }, { art: 'warm' }],
  burns: [{ art: 'water' }, { art: 'safety' }, { art: 'cover' }, { art: 'nope' }, { art: 'warm' }],
  seizure: [{ art: 'timer' }, { art: 'cushion' }, { art: 'nope' }, { art: 'recovery' }, { art: 'phone' }],
};

/** The Adult / Child / Baby switch shown on CPR guides. */
export const CPR_VARIANTS: { id: GuideId; variant: Variant }[] = [
  { id: 'cpr-adult', variant: 'adult' },
  { id: 'cpr-child', variant: 'child' },
  { id: 'cpr-baby', variant: 'baby' },
];
