/* The big SOS button. Press and HOLD for 2 seconds while a ring fills up,
   so nobody calls an ambulance by accident. Keyboard: hold Enter or Space. */
import { useEffect, useRef, useState } from 'react';
import { useT } from '../../../lib/i18n';

const HOLD_MS = 2000;
const R = 104;
const CIRCUMFERENCE = 2 * Math.PI * R;

export default function SosHoldButton({ onConfirm }: { onConfirm: () => void }) {
  const t = useT();
  const [progress, setProgress] = useState(0); // 0 → 1 while holding
  const startedAt = useRef<number | null>(null);
  const frame = useRef(0);
  const confirmRef = useRef(onConfirm);
  useEffect(() => {
    confirmRef.current = onConfirm;
  }, [onConfirm]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const stop = () => {
    cancelAnimationFrame(frame.current);
    startedAt.current = null;
    setProgress(0);
  };

  const begin = () => {
    if (startedAt.current !== null) return;
    startedAt.current = performance.now();
    const step = (time: number) => {
      if (startedAt.current === null) return;
      const p = Math.min(1, (time - startedAt.current) / HOLD_MS);
      setProgress(p);
      if (p >= 1) {
        stop();
        confirmRef.current();
        return;
      }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  const isKey = (key: string) => key === 'Enter' || key === ' ';
  const holding = progress > 0;

  return (
    <div className="flex flex-col items-center">
      <div className="relative grid h-[272px] w-[272px] place-items-center">
        {/* Soft halos behind the button */}
        <span className="absolute inset-0 rounded-full bg-sos-soft/45" aria-hidden />
        <span className="absolute inset-[24px] rounded-full bg-sos-soft" aria-hidden />
        {!holding && (
          <>
            <span className="sos-ring absolute inset-[42px] rounded-full border-2 border-sos/50" aria-hidden />
            <span className="sos-ring delay absolute inset-[42px] rounded-full border-2 border-sos/50" aria-hidden />
          </>
        )}

        {/* Hold progress, drawn on the inner halo */}
        <svg viewBox="0 0 224 224" className="absolute inset-[24px] -rotate-90" aria-hidden>
          <circle cx="112" cy="112" r={R} fill="none" stroke="var(--sos)" strokeOpacity="0.12" strokeWidth="6" />
          <circle
            cx="112"
            cy="112"
            r={R}
            fill="none"
            stroke="var(--sos)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            opacity={holding ? 1 : 0}
          />
        </svg>

        <button
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            begin();
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onKeyDown={(e) => {
            if (isKey(e.key) && !e.repeat) {
              e.preventDefault();
              begin();
            }
          }}
          onKeyUp={(e) => isKey(e.key) && stop()}
          onContextMenu={(e) => e.preventDefault()}
          style={{
            background: 'radial-gradient(circle at 50% 30%, #e0473f 0%, var(--sos) 55%, var(--sos-strong) 100%)',
            boxShadow:
              '0 20px 36px -14px rgb(163 31 31 / 0.6), inset 0 2px 0 rgb(255 255 255 / 0.22), inset 0 -8px 18px rgb(0 0 0 / 0.18)',
          }}
          className={`relative grid h-[176px] w-[176px] touch-none select-none place-items-center rounded-full text-white outline-offset-8 transition-transform duration-150 ${holding ? 'scale-[0.96]' : ''}`}
          aria-label={t('sosHint')}
        >
          <span className="text-[52px] font-extrabold leading-none tracking-wide">SOS</span>
        </button>
      </div>
      <p className={`-mt-1 text-center text-sm ${holding ? 'font-semibold text-sos' : 'font-medium text-muted'}`}>
        {holding ? t('keepHolding') : t('sosHint')}
      </p>
    </div>
  );
}
