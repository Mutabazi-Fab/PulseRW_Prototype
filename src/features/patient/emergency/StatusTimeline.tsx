/* Request sent → Ambulance assigned → On the way → Arriving → Arrived */
import { Check } from 'lucide-react';
import { useT, type TKey } from '../../../lib/i18n';

const STEPS: TKey[] = ['stepSent', 'stepAssigned', 'stepOnWay', 'stepArriving', 'stepArrived'];

/** stage = index of the current step (0..4). */
export default function StatusTimeline({ stage }: { stage: number }) {
  const t = useT();
  return (
    <ol>
      {STEPS.map((key, i) => {
        const done = i < stage || (i === stage && i === STEPS.length - 1);
        const current = i === stage && !done;
        return (
          <li key={key} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span className="relative grid h-6 w-6 place-items-center">
                {current && <span className="absolute inset-0 animate-ping rounded-full bg-accent/30" aria-hidden />}
                <span
                  className={`relative grid h-6 w-6 place-items-center rounded-full ${
                    done ? 'bg-ok text-white' : current ? 'bg-accent-fill ring-4 ring-accent-soft' : 'border-2 border-line bg-panel'
                  }`}
                >
                  {done && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />}
                  {current && <span className="h-2 w-2 rounded-full bg-on-accent" aria-hidden />}
                </span>
              </span>
              {i < STEPS.length - 1 && <span className={`my-1 h-4 w-0.5 rounded-full ${i < stage ? 'bg-ok' : 'bg-track'}`} />}
            </div>
            <p className={`text-[15px] leading-6 ${current ? 'font-semibold text-ink' : done ? 'font-medium text-ink' : 'text-muted'}`}>{t(key)}</p>
          </li>
        );
      })}
    </ol>
  );
}
