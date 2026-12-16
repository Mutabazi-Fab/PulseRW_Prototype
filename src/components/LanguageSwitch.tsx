/* EN / RW / FR switch (Patient app and Contact app each have their own language). */
import type { Lang } from '../store/types';
import { LANGS, LANG_NAMES, LANG_SHORT } from '../lib/i18n';

type Props = { value: Lang; onChange: (lang: Lang) => void; size?: 'md' | 'sm' };

export default function LanguageSwitch({ value, onChange, size = 'md' }: Props) {
  const button = size === 'sm' ? 'h-7 w-9 text-xs' : 'h-9 w-11 text-sm';
  return (
    <div className="flex rounded-full bg-hover p-1 ring-1 ring-line/60">
      {LANGS.map((l) => (
        <button
          key={l}
          onClick={() => onChange(l)}
          title={LANG_NAMES[l]}
          aria-pressed={value === l}
          className={`${button} rounded-full font-bold transition ${value === l ? 'bg-panel text-accent-strong shadow-sm' : 'text-muted hover:text-ink'}`}
        >
          {LANG_SHORT[l]}
        </button>
      ))}
    </div>
  );
}
