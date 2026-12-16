/* Profile wizard – optional steps: medical info, medicines & history, other details. */
import type { Severity } from '../../../store/types';
import { Field } from '../components/Field';
import { ChipAdder, MultiChips, SingleChips } from '../components/Chips';
import type { StepProps } from './stepsAbout';
import {
  ALLERGY_OPTIONS, BLOOD_TYPES, CONDITION_OPTIONS, DISABILITY_OPTIONS, HISTORY_OPTIONS,
  HOSPITAL_OPTIONS, IMPLANT_OPTIONS, MEDICINE_OPTIONS, SEVERITIES, toggleIn, withCustom,
} from './options';

export function StepMedical({ p, update }: StepProps) {
  const allergyNames = p.allergies.map((a) => a.name);

  const toggleAllergy = (name: string) =>
    update({
      allergies: allergyNames.includes(name)
        ? p.allergies.filter((a) => a.name !== name)
        : [...p.allergies, { name, severity: 'Moderate' }],
    });

  const setSeverity = (name: string, severity: Severity) =>
    update({ allergies: p.allergies.map((a) => (a.name === name ? { ...a, severity } : a)) });

  return (
    <div className="space-y-6">
      <Field label="Blood type">
        <SingleChips options={BLOOD_TYPES} value={p.bloodType} onChange={(bloodType) => update({ bloodType })} />
        {p.bloodType && p.bloodType !== "Don't know" && (
          <div className="mt-3">
            <SingleChips
              options={['lab', 'unsure'] as const}
              labels={{ lab: 'Confirmed by a lab test', unsure: 'Not confirmed' }}
              value={p.bloodConfirmed ? 'lab' : 'unsure'}
              onChange={(v) => update({ bloodConfirmed: v === 'lab' })}
            />
          </div>
        )}
      </Field>

      <Field label="Allergies">
        <MultiChips options={withCustom(ALLERGY_OPTIONS, allergyNames)} selected={allergyNames} onToggle={toggleAllergy} />
        <ChipAdder placeholder="Other allergy…" onAdd={(v) => !allergyNames.includes(v) && toggleAllergy(v)} />
        {p.allergies.length > 0 && (
          <div className="mt-3 space-y-3 rounded-lg bg-panel p-3 ring-1 ring-line">
            <p className="text-sm font-bold text-ink">How severe?</p>
            {p.allergies.map((a) => (
              <div key={a.name}>
                <p className="mb-1 text-sm font-semibold text-ink">{a.name}</p>
                <SingleChips options={SEVERITIES} value={a.severity} onChange={(s) => setSeverity(a.name, s)} />
              </div>
            ))}
          </div>
        )}
      </Field>

      <Field label="Conditions">
        <MultiChips
          options={withCustom(CONDITION_OPTIONS, p.conditions)}
          selected={p.conditions}
          onToggle={(v) => update({ conditions: toggleIn(p.conditions, v) })}
        />
        <ChipAdder placeholder="Other condition…" onAdd={(v) => update({ conditions: [...new Set([...p.conditions, v])] })} />
      </Field>
    </div>
  );
}

export function StepHistory({ p, update }: StepProps) {
  return (
    <div className="space-y-6">
      <Field label="Current medicines">
        <MultiChips
          options={withCustom(MEDICINE_OPTIONS, p.medicines)}
          selected={p.medicines}
          onToggle={(v) => update({ medicines: toggleIn(p.medicines, v) })}
        />
        <ChipAdder placeholder="Other medicine…" onAdd={(v) => update({ medicines: [...new Set([...p.medicines, v])] })} />
      </Field>
      <Field label="Past accidents and surgeries">
        <MultiChips
          options={withCustom(HISTORY_OPTIONS, p.history)}
          selected={p.history}
          onToggle={(v) => update({ history: toggleIn(p.history, v) })}
        />
        <ChipAdder placeholder="Add with year, e.g. Knee surgery 2019" onAdd={(v) => update({ history: [...new Set([...p.history, v])] })} />
      </Field>
      <Field label="Implants">
        <MultiChips
          options={withCustom(IMPLANT_OPTIONS, p.implants)}
          selected={p.implants}
          onToggle={(v) => update({ implants: toggleIn(p.implants, v) })}
        />
      </Field>
    </div>
  );
}

export function StepOther({ p, update }: StepProps) {
  return (
    <div className="space-y-6">
      {p.sex === 'Female' && (
        <Field label="Pregnancy">
          <SingleChips
            options={['no', 'yes'] as const}
            labels={{ no: 'Not pregnant', yes: 'Pregnant' }}
            value={p.pregnant ? 'yes' : 'no'}
            onChange={(v) => update({ pregnant: v === 'yes' })}
          />
          {p.pregnant && (
            <div className="mt-3 flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={42}
                value={p.pregnancyWeeks ?? ''}
                onChange={(e) => update({ pregnancyWeeks: Number(e.target.value) || undefined })}
                className="h-12 w-24 rounded-xl border-2 border-line px-3 text-lg"
              />
              <span className="font-semibold text-muted">weeks</span>
            </div>
          )}
        </Field>
      )}
      <Field label="Disabilities">
        <MultiChips
          options={DISABILITY_OPTIONS}
          selected={p.disabilities}
          onToggle={(v) => update({ disabilities: toggleIn(p.disabilities, v) })}
        />
      </Field>
      <Field label="Usual hospital">
        <SingleChips options={HOSPITAL_OPTIONS} value={p.usualHospital} onChange={(usualHospital) => update({ usualHospital })} />
      </Field>
    </div>
  );
}
