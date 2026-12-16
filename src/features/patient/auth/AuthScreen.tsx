/* Sign up (name, phone, password – no real verification) or pick a demo account. */
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useSim } from '../../../store/store';
import { patientLogin } from '../../../store/actions';
import Logo from '../../../components/Logo';
import Avatar from '../../../components/Avatar';
import { Field, TextInput } from '../components/Field';

export default function AuthScreen({ onSignUp }: { onSignUp: (name: string, phone: string) => void }) {
  const { patients } = useSim();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+250 7');
  const [password, setPassword] = useState('');
  const valid = name.trim().length > 1 && phone.replace(/\D/g, '').length >= 10 && password.length >= 4;

  return (
    <div className="h-full overflow-y-auto px-6 pb-8 pt-8">
      <Logo size="lg" />
      <p className="mt-3 text-lg text-muted">Ambulance help, one tap away.</p>

      <h2 className="mt-8 text-xl font-semibold text-ink">Create your account</h2>
      <div className="mt-4 space-y-4">
        <Field label="Your name" required>
          <TextInput value={name} onChange={setName} placeholder="e.g. Aline Uwase" />
        </Field>
        <Field label="Phone number" required>
          <TextInput type="tel" value={phone} onChange={setPhone} placeholder="+250 7xx xxx xxx" />
        </Field>
        <Field label="Password" required hint="At least 4 characters. No real verification in this prototype.">
          <TextInput type="password" value={password} onChange={setPassword} />
        </Field>
        <button
          disabled={!valid}
          onClick={() => onSignUp(name.trim(), phone.trim())}
          className="h-14 w-full rounded-lg bg-accent-fill text-lg font-bold text-on-accent shadow disabled:bg-line"
        >
          Create account
        </button>
      </div>

      <div className="mt-8 flex items-center gap-3 text-sm text-muted">
        <span className="h-px flex-1 bg-track" /> or log in with a demo account <span className="h-px flex-1 bg-track" />
      </div>
      <div className="mt-4 space-y-2">
        {patients.map((p) => (
          <button
            key={p.id}
            onClick={() => patientLogin(p.id)}
            className="flex w-full items-center gap-3 rounded-lg bg-panel p-3 text-left ring-1 ring-line active:bg-accent-soft"
          >
            <Avatar name={p.fullName} photo={p.photo} size={44} />
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-ink">{p.fullName}</span>
              <span className="block text-sm text-muted">
                {p.phone} · {p.insurance}
              </span>
            </span>
            <ChevronRight className="h-5 w-5 text-muted" aria-hidden />
          </button>
        ))}
      </div>
    </div>
  );
}
