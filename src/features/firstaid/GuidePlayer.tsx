/* =====================================================================
   Step-by-step first aid guide: animation, large text, Previous / Next.
   Fills the phone screen. Used in emergencies and in "Learn first aid".
   ===================================================================== */
import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { CPR_VARIANTS, type GuideId } from './guides';
import { localGuide, useFirstAidText } from './text';
import Illustration from './illustrations/Illustration';
import CprMetronome from './CprMetronome';
import { useT } from '../../lib/i18n';

interface Props {
  guideId: GuideId;
  onClose: () => void;
  banner?: ReactNode; // e.g. the live ETA strip during an emergency
}

export default function GuidePlayer({ guideId, onClose, banner }: Props) {
  const t = useT();
  const fa = useFirstAidText();
  const [id, setId] = useState<GuideId>(guideId);
  const [index, setIndex] = useState(0);
  const guide = localGuide(id, fa);
  const step = guide.steps[Math.min(index, guide.steps.length - 1)];
  const isLast = index >= guide.steps.length - 1;
  const isCpr = id.startsWith('cpr');

  const switchTo = (next: GuideId) => {
    setId(next);
    setIndex(0);
  };

  return (
    <div className="slide-up absolute inset-0 z-30 flex flex-col bg-panel">
      {banner}
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full bg-hover text-xl" aria-label={t('close')}>
          <X className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold text-ink">
            {guide.title}
          </p>
          <p className="text-sm text-muted">
            {fa.ui.step(index + 1, guide.steps.length)}
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="flex gap-1.5 px-4 pt-3">
        {guide.steps.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= index ? 'bg-accent-fill' : 'bg-track'}`} />
        ))}
      </div>

      {/* CPR: adult / child / baby */}
      {isCpr && (
        <div className="mx-4 mt-3 grid grid-cols-3 gap-1 rounded-xl bg-hover p-1">
          {CPR_VARIANTS.map((v) => (
            <button
              key={v.id}
              onClick={() => switchTo(v.id)}
              className={`rounded-lg py-2 text-sm font-bold ${id === v.id ? 'bg-panel text-accent-strong shadow' : 'text-muted'}`}
            >
              {fa.ui[v.variant]}
            </button>
          ))}
        </div>
      )}

      {/* Step body */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        <div key={`${id}-${index}`} className="slide-up">
          <div className="h-48 overflow-hidden rounded-lg">
            <Illustration step={step} />
          </div>
          {step.beat && (
            <div className="mt-3">
              <CprMetronome />
            </div>
          )}
          <p className="mt-4 text-[22px] font-bold leading-snug text-ink">{step.text}</p>
          {step.detail && <p className="mt-2 rounded-xl bg-accent-soft p-3 text-base text-accent-strong">{step.detail}</p>}
        </div>
      </div>

      {/* Navigation */}
      <div className="grid grid-cols-2 gap-3 border-t border-line p-4">
        <button
          onClick={() => setIndex(Math.max(0, index - 1))}
          disabled={index === 0}
          className="h-14 rounded-lg border-2 border-line text-lg font-bold text-ink disabled:opacity-40"
        >
          {t('prev')}
        </button>
        <button
          onClick={() => (isLast ? onClose() : setIndex(index + 1))}
          className="h-14 rounded-lg bg-accent-fill text-lg font-bold text-on-accent shadow active:bg-accent-fill-hover"
        >
          {isLast ? t('finish') : t('next')}
        </button>
      </div>
    </div>
  );
}
