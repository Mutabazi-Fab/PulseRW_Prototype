/* =====================================================================
   Translations (EN / RW / FR) for the Patient app and the Contact app.
   Texts are in en.ts, rw.ts and fr.ts in this folder.
   NOTE: Kinyarwanda and French texts are a first draft – please have
   them checked by a native speaker before presenting.
   ===================================================================== */
import { createContext, useContext } from 'react';
import { useSim } from '../../store/store';
import type { Lang } from '../../store/types';
import { en, type TKey } from './en';
import { rw } from './rw';
import { fr } from './fr';

export type { TKey };
export type TFn = (key: TKey, vars?: Record<string, string | number>) => string;

const DICT: Record<Lang, Record<TKey, string>> = { en, rw, fr };

export const LANG_NAMES: Record<Lang, string> = { en: 'English', rw: 'Kinyarwanda', fr: 'Français' };
export const LANG_SHORT: Record<Lang, string> = { en: 'EN', rw: 'RW', fr: 'FR' };
export const LANGS: Lang[] = ['en', 'rw', 'fr'];

/** Lets a part of the screen use another language than the Patient app
    (the Contact app is a different phone with its own language). */
export const LangContext = createContext<Lang | null>(null);

/** The language for the current screen. */
export function useLang(): Lang {
  const patientLang = useSim().patientApp.lang;
  return useContext(LangContext) ?? patientLang;
}

/** t('key') or t('key', { name: 'Aline' }) for "{name}" placeholders. */
export function translate(lang: Lang): TFn {
  return (key, vars) => {
    let text: string = DICT[lang][key] ?? en[key];
    if (vars) for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(String(v));
    return text;
  };
}

/** Hook: returns t() in the current screen's language. */
export function useT(): TFn {
  return translate(useLang());
}
