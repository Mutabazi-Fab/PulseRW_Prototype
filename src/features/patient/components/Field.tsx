/* Form building blocks for the Patient app (large, high-contrast). */
import type { ReactNode } from 'react';

export const inputCls =
  'h-13 w-full rounded-xl border-2 border-line bg-panel px-4 text-base text-ink outline-none focus:border-accent';

/** A titled form field. (A <div>, not a <label>, so chip buttons inside are not clicked by accident.) */
export function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-bold text-ink">
        {label}
        {required && <span className="ml-0.5 text-sos">*</span>}
      </p>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={inputCls}
    />
  );
}
