/* Profile wizard – required steps: About you, Emergency contact, Insurance. */
import { useRef, type ChangeEvent } from 'react';
import { Camera } from 'lucide-react';
import type { EmergencyContact, Lang, PatientProfile } from '../../../store/types';
import Avatar from '../../../components/Avatar';
import { LANG_NAMES } from '../../../lib/i18n';
import { Field, TextInput } from '../components/Field';
import { SingleChips } from '../components/Chips';
import { INSURERS, RELATIONSHIPS, SEXES } from './options';

export interface StepProps {
  p: PatientProfile;
  update: (patch: Partial<PatientProfile>) => void;
}

const LANGS: Lang[] = ['en', 'rw', 'fr'];

export function StepAbout({ p, update }: StepProps) {
  const fileInput = useRef<HTMLInputElement>(null);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => update({ photo: String(reader.result) });
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <Field label="Photo" required hint="Helps the crew recognise you.">
        <div className="flex items-center gap-4">
          <Avatar name={p.fullName || '?'} photo={p.photo} size={76} />
          <div className="flex flex-col gap-2">
            <button type="button" onClick={() => fileInput.current?.click()} className="flex h-11 items-center gap-2 rounded-xl bg-accent-fill px-4 font-bold text-on-accent">
              <Camera className="h-5 w-5" aria-hidden />
              Upload photo
            </button>
            <button type="button" onClick={() => update({ photo: 'avatar' })} className="h-9 rounded-xl px-2 text-sm font-semibold text-accent-strong underline">
              Use initials for the demo
            </button>
          </div>
          <input ref={fileInput} type="file" accept="image/*" hidden onChange={onFile} />
        </div>
        {p.photo && <p className="mt-1 text-sm font-semibold text-ok">Photo added</p>}
      </Field>
      <Field label="Full name" required>
        <TextInput value={p.fullName} onChange={(fullName) => update({ fullName })} />
      </Field>
      <Field label="Date of birth" required>
        <TextInput type="date" value={p.dob} onChange={(dob) => update({ dob })} />
      </Field>
      <Field label="Sex" required>
        <SingleChips options={SEXES} value={p.sex} onChange={(sex) => update({ sex })} />
      </Field>
      <Field label="Phone" required>
        <TextInput type="tel" value={p.phone} onChange={(phone) => update({ phone })} />
      </Field>
      <Field label="Language" required>
        <SingleChips options={LANGS} labels={LANG_NAMES} value={p.language} onChange={(language) => update({ language })} />
      </Field>
    </div>
  );
}

const EMPTY_CONTACT: EmergencyContact = { name: '', relationship: '', phone: '+250 7' };

export function StepContacts({ p, update }: StepProps) {
  const contacts = p.contacts.length ? p.contacts : [EMPTY_CONTACT];
  const set = (i: number, patch: Partial<EmergencyContact>) =>
    update({ contacts: contacts.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const remove = (i: number) => update({ contacts: contacts.filter((_, j) => j !== i) });

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">We will notify this person if you request an ambulance or your crash device raises an alarm.</p>
      {contacts.map((c, i) => (
        <div key={i} className="space-y-3 rounded-lg bg-panel p-4 ring-1 ring-line">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-ink">Contact {i + 1}</p>
            {i > 0 && (
              <button type="button" onClick={() => remove(i)} className="text-sm font-semibold text-muted">
                Remove
              </button>
            )}
          </div>
          <Field label="Name" required>
            <TextInput value={c.name} onChange={(name) => set(i, { name })} />
          </Field>
          <Field label="Relationship" required>
            <SingleChips options={RELATIONSHIPS} value={c.relationship} onChange={(relationship) => set(i, { relationship })} />
          </Field>
          <Field label="Phone" required>
            <TextInput type="tel" value={c.phone} onChange={(phone) => set(i, { phone })} />
          </Field>
        </div>
      ))}
      <button
        type="button"
        onClick={() => update({ contacts: [...contacts, EMPTY_CONTACT] })}
        className="h-12 w-full rounded-lg border-2 border-dashed border-accent/40 font-bold text-accent-strong"
      >
        + Add another contact
      </button>
    </div>
  );
}

export function StepInsurance({ p, update }: StepProps) {
  return (
    <div className="space-y-5">
      <Field label="Insurance provider" required>
        <SingleChips options={INSURERS} value={p.insurance} onChange={(insurance) => update({ insurance })} />
      </Field>
      <Field label="Member number" required hint="As written on your insurance card.">
        <TextInput value={p.memberNumber} onChange={(memberNumber) => update({ memberNumber })} placeholder="e.g. MUT-0412-2291" />
      </Field>
    </div>
  );
}
