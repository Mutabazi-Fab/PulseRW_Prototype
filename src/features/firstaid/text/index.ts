/* Picks the first aid text for the Patient app's current language
   and joins it with the step structure from guides.ts. */
import { useLang } from '../../../lib/i18n';
import type { Lang } from '../../../store/types';
import { GUIDE_IDS, GUIDE_STEPS, type GuideId, type StepShape } from '../guides';
import type { FirstAidText, StepText } from './types';
import { en } from './en';
import { fr } from './fr';
import { rw } from './rw';

const TEXTS: Record<Lang, FirstAidText> = { en, fr, rw };

export type GuideStep = StepShape & StepText;

export interface Guide {
  id: GuideId;
  title: string;
  summary: string;
  steps: GuideStep[];
}

/** Hook: all first aid text (guides, labels, captions) in the current language. */
export function useFirstAidText(): FirstAidText {
  return TEXTS[useLang()];
}

/** One guide in the given language. Missing text falls back to English. */
export function localGuide(id: GuideId, text: FirstAidText): Guide {
  const g = text.guides[id] ?? en.guides[id];
  return {
    id,
    title: g.title,
    summary: g.summary,
    steps: GUIDE_STEPS[id].map((shape, i) => ({ ...shape, ...(g.steps[i] ?? en.guides[id].steps[i]) })),
  };
}

// While developing: warn if a language file has a different number of steps.
if (import.meta.env.DEV) {
  for (const [lang, text] of Object.entries(TEXTS)) {
    for (const id of GUIDE_IDS) {
      const want = GUIDE_STEPS[id].length;
      const got = text.guides[id]?.steps.length;
      if (got !== want) console.warn(`First aid text: ${lang}/${id} has ${got} steps, guides.ts has ${want}.`);
    }
  }
}
