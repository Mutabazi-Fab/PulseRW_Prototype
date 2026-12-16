/* =====================================================================
   Medical profile, filled in step by step with a progress bar.
   Steps 1–3 are required; steps 4–6 are optional.
   ===================================================================== */
import { useState } from 'react';
import type { PatientProfile } from '../../../store/types';
import { StepAbout, StepContacts, StepInsurance } from './stepsAbout';
import { StepHistory, StepMedical, StepOther } from './stepsMedical';

const STEPS = [
  { title: 'About you', optional: false },
  { title: 'Emergency contact', optional: false },
  { title: 'Insurance', optional: false },
  { title: 'Medical information', optional: true },
  { title: 'Medicines & history', optional: true },
  { title: 'Other details', optional: true },
];

/** Returns an error message, or '' if the step is complete. */
function validate(step: number, p: PatientProfile): string {
  if (step === 0) {
    if (!p.photo) return 'Please add a photo (or use initials for the demo).';
    if (p.fullName.trim().length < 2) return 'Please enter your full name.';
    if (!p.dob) return 'Please enter your date of birth.';
    if (!p.sex) return 'Please select your sex.';
    if (p.phone.replace(/\D/g, '').length < 10) return 'Please enter a valid phone number.';
  }
  if (step === 1) {
    const ok = p.contacts.some((c) => c.name.trim() && c.relationship && c.phone.replace(/\D/g, '').length >= 10);
    if (!ok) return 'Add at least one emergency contact (name, relationship and phone).';
  }
  if (step === 2) {
    if (!p.insurance) return 'Please choose your insurance provider.';
    if (!p.memberNumber.trim()) return 'Please enter your member number.';
  }
  return '';
}

interface Props {
  initial: PatientProfile;
  isNew: boolean;
  onDone: (p: PatientProfile) => void;
  onCancel: () => void;
}

export default function ProfileWizard({ initial, isNew, onDone, onCancel }: Props) {
  const [p, setP] = useState(initial);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const update = (patch: Partial<PatientProfile>) => setP((prev) => ({ ...prev, ...patch }));
  const isLast = step === STEPS.length - 1;

  const next = () => {
    const err = validate(step, p);
    setError(err);
    if (err) return;
    if (isLast) onDone({ ...p, contacts: p.contacts.filter((c) => c.name.trim()) });
    else setStep(step + 1);
  };

  const back = () => {
    setError('');
    if (step === 0) onCancel();
    else setStep(step - 1);
  };

  return (
    <div className="flex h-full flex-col bg-bg">
      {/* Header + progress */}
      <div className="border-b border-line bg-panel px-5 pb-4 pt-3">
        <div className="flex items-center justify-between">
          <button onClick={back} className="h-10 text-base font-semibold text-accent-strong">
            {step === 0 ? 'Cancel' : 'Back'}
          </button>
          <span className="text-sm font-semibold text-muted">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>
        <h1 className="mt-1 text-2xl font-semibold text-ink">{STEPS[step].title}</h1>
        <p className="text-sm text-muted">
          {STEPS[step].optional ? 'Optional – but it helps the crew treat you safely.' : 'Required'}
          {isNew ? '' : ' · editing your profile'}
        </p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-track">
          <div className="h-full rounded-full bg-accent-fill transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
      </div>

      {/* Step content */}
      <div key={step} className="slide-up min-h-0 flex-1 overflow-y-auto px-5 py-5">
        {step === 0 && <StepAbout p={p} update={update} />}
        {step === 1 && <StepContacts p={p} update={update} />}
        {step === 2 && <StepInsurance p={p} update={update} />}
        {step === 3 && <StepMedical p={p} update={update} />}
        {step === 4 && <StepHistory p={p} update={update} />}
        {step === 5 && <StepOther p={p} update={update} />}
      </div>

      {/* Footer */}
      <div className="border-t border-line bg-panel p-4">
        {error && <p className="mb-2 rounded-xl bg-warn-soft px-3 py-2 text-sm font-semibold text-warn">{error}</p>}
        <div className="flex gap-3">
          {STEPS[step].optional && !isLast && (
            <button onClick={() => setStep(step + 1)} className="h-14 flex-1 rounded-lg border-2 border-line text-lg font-bold text-muted">
              Skip
            </button>
          )}
          <button onClick={next} className="h-14 flex-[2] rounded-lg bg-accent-fill text-lg font-bold text-on-accent shadow">
            {isLast ? 'Save profile' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
