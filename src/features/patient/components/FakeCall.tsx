/* Simulated phone call screen (no real call is made). */
import { useEffect, useState } from 'react';
import { Phone, PhoneOff } from 'lucide-react';
import { formatClock } from '../../../lib/geo';
import { useT } from '../../../lib/i18n';

export default function FakeCall({ who, number, onEnd }: { who: string; number: string; onEnd: () => void }) {
  const t = useT();
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="slide-up absolute inset-0 z-40 flex flex-col items-center justify-between bg-slate-900 px-6 py-16 text-white">
      <div className="text-center">
        <p className="rounded-full bg-white/10 px-3 py-1 text-xs text-amber-200">{t('simulatedCall')}</p>
        <div className="mx-auto mt-8 grid h-24 w-24 place-items-center rounded-full bg-brand-600"><Phone className="h-10 w-10" aria-hidden /></div>
        <p className="mt-5 text-3xl font-bold">{who}</p>
        <p className="mt-1 text-slate-300">{number}</p>
        <p className="mt-3 font-mono text-lg">{seconds < 3 ? 'Calling…' : formatClock(seconds - 3)}</p>
      </div>
      <button
        onClick={onEnd}
        className="grid h-20 w-20 place-items-center rounded-full bg-sos-600 text-3xl shadow-sm"
        aria-label="End call"
      >
        <PhoneOff className="h-8 w-8" />
      </button>
    </div>
  );
}
