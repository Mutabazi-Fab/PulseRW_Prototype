/* Caption bar at the bottom that narrates the "Run demo" story. */
import { X } from 'lucide-react';
import { setState, useSim } from '../store/store';

export default function DemoCaption() {
  const { demo } = useSim();
  if (!demo.step) return null;

  const dismiss = () => setState((s) => ({ ...s, demo: { ...s.demo, step: '' } }));

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-5 z-[2000] flex justify-center px-4">
      <div
        key={demo.step}
        className="slide-up pointer-events-auto flex max-w-3xl items-center gap-3 rounded-lg bg-ink/90 px-5 py-3 text-sm text-white shadow-2xl backdrop-blur"
      >
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${demo.running ? 'blink bg-ok' : 'bg-muted'}`} />
        <span className="font-medium leading-snug">{demo.step}</span>
        {!demo.running && (
          <button onClick={dismiss} className="ml-2 text-muted hover:text-white" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
