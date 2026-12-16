/* Crew login: choose your ambulance and enter a PIN (any 4 digits in the prototype). */
import { useState } from 'react';
import { useSim } from '../../store/store';
import { crewLogin } from '../../store/actions';
import { isLocationUnknown } from '../../store/selectors';
import Logo from '../../components/Logo';
import { StatusBadge } from '../../components/Badges';

export default function CrewLogin() {
  const s = useSim();
  const [ambId, setAmbId] = useState<string | null>(null);
  const [pin, setPin] = useState('1234');
  const valid = ambId && /^\d{4}$/.test(pin);

  return (
    <div className="flex h-full">
      <div className="flex w-80 shrink-0 flex-col justify-between bg-accent-fill p-8 text-on-accent">
        <div>
          <div className="rounded-xl bg-panel p-2">
            <Logo />
          </div>
          <p className="mt-6 text-3xl font-bold leading-tight">Crew tablet</p>
          <p className="mt-2 text-on-accent/80">See your job, the route and the patient’s profile before you arrive.</p>
        </div>
        <p className="text-xs text-on-accent/80">Prototype - simulated data. Not connected to any real dispatch system.</p>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-8">
        <p className="text-2xl font-semibold text-ink">1. Choose your ambulance</p>
        <div className="mt-4 grid grid-cols-2 gap-3 overflow-y-auto pr-1">
          {s.ambulances.map((a) => (
            <button
              key={a.id}
              onClick={() => setAmbId(a.id)}
              className={`rounded-lg p-3 text-left ring-2 transition ${ambId === a.id ? 'bg-accent-soft ring-accent' : 'bg-panel ring-line hover:ring-accent/40'}`}
            >
              <div className="flex items-center justify-between">
                <p className="code text-lg font-semibold text-ink">{a.id}</p>
                <StatusBadge status={a.status} unknown={isLocationUnknown(a, s.now)} />
              </div>
              <p className="text-sm text-muted">
                {a.plate} · base {a.base}
              </p>
              <p className="text-sm text-muted">{a.crew.join(' & ')}</p>
            </button>
          ))}
        </div>

        <div className="mt-6 flex items-end gap-4">
          <div>
            <p className="text-2xl font-semibold text-ink">2. Crew PIN</p>
            <input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              inputMode="numeric"
              className="mt-2 h-14 w-48 rounded-xl border-2 border-line px-4 text-center font-mono text-2xl tracking-[0.5em] outline-none focus:border-accent"
              aria-label="Crew PIN"
            />
          </div>
          <button
            disabled={!valid}
            onClick={() => ambId && crewLogin(ambId)}
            className="h-14 flex-1 rounded-xl bg-accent-fill text-xl font-bold text-on-accent shadow disabled:bg-line"
          >
            Log in {ambId ? `to ${ambId}` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}
