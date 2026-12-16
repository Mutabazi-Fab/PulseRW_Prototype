/* Tap-to-select chips (used instead of typing wherever possible). */
import { useState } from 'react';
import { Check } from 'lucide-react';

const BASE = 'min-h-11 rounded-full border-2 px-4 py-1.5 text-[15px] font-semibold transition active:scale-95';
const ON = 'border-accent bg-accent-fill text-on-accent';
const OFF = 'border-line bg-panel text-ink hover:border-accent/40';

/** Several can be selected. */
export function MultiChips({ options, selected, onToggle }: { options: string[]; selected: string[]; onToggle: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o);
        return (
          <button type="button" key={o} onClick={() => onToggle(o)} className={`${BASE} ${on ? ON : OFF}`}>
            {on && <Check className="-ml-1 mr-1 inline h-4 w-4 align-[-3px]" aria-hidden />}
            {o}
          </button>
        );
      })}
    </div>
  );
}

/** Only one can be selected. */
export function SingleChips<T extends string>({
  options,
  value,
  onChange,
  labels,
}: {
  options: readonly T[];
  value: T | '' | undefined;
  onChange: (v: T) => void;
  labels?: Partial<Record<T, string>>;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button type="button" key={o} onClick={() => onChange(o)} className={`${BASE} ${value === o ? ON : OFF}`}>
          {labels?.[o] ?? o}
        </button>
      ))}
    </div>
  );
}

/** Small "type your own" box for anything not in the chip list. */
export function ChipAdder({ placeholder, onAdd }: { placeholder: string; onAdd: (v: string) => void }) {
  const [text, setText] = useState('');
  const add = () => {
    const v = text.trim();
    if (v) onAdd(v);
    setText('');
  };
  return (
    <div className="mt-2 flex gap-2">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && add()}
        placeholder={placeholder}
        className="h-11 min-w-0 flex-1 rounded-full border-2 border-dashed border-line bg-panel px-4 text-[15px] outline-none focus:border-accent"
      />
      <button type="button" onClick={add} className="h-11 rounded-full bg-ink px-4 text-sm font-bold text-white">
        + Add
      </button>
    </div>
  );
}
