/* The main status card on the tracking screen:
   finding an ambulance → on the way (ETA, progress, crew, call) → arrived. */
import { Ambulance, Check, MapPin, Phone } from 'lucide-react';
import { useSim } from '../../../store/store';
import type { Ambulance as Amb } from '../../../store/types';
import { etaSec, remainingM } from '../../../store/selectors';
import { closePatientEmergency } from '../../../store/actions';
import { formatClock, formatDistance } from '../../../lib/geo';
import { useT } from '../../../lib/i18n';
import Avatar from '../../../components/Avatar';
import { CARD } from '../ui';

const clockTime = (t: number) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function FindingCard({ number }: { number: number }) {
  const t = useT();
  return (
    <div className={`${CARD} flex items-center gap-4 p-4`}>
      <div className="relative grid h-14 w-14 shrink-0 place-items-center">
        <span className="sos-ring absolute inset-0 rounded-full border-2 border-accent/50" aria-hidden />
        <span className="sos-ring delay absolute inset-0 rounded-full border-2 border-accent/50" aria-hidden />
        <span className="grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent-strong">
          <Ambulance className="h-6 w-6" aria-hidden />
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-lg font-semibold leading-snug text-ink">{t('findingAmbulance')}</p>
        <p className="mt-0.5 text-[13px] text-muted">{t('findingSub')}</p>
        <p className="mt-1 text-xs font-semibold tabular-nums text-accent-strong">{t('requestNumber', { n: number })}</p>
      </div>
    </div>
  );
}

export function OnTheWayCard({ amb, onCall }: { amb: Amb; onCall: () => void }) {
  const t = useT();
  const s = useSim();
  const eta = etaSec(amb, s);
  const left = remainingM(amb);
  const progress = amb.legTotalM ? Math.min(1, Math.max(0, 1 - left / amb.legTotalM)) : 0;

  return (
    <div className={`${CARD} p-4`}>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-strong">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          {t('ambulanceOnWay')}
        </span>
        <span className="code rounded-full bg-hover px-2.5 py-1 text-xs font-semibold text-ink">{amb.id}</span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-[13px] text-muted">{t('eta')}</p>
          <p className="text-[48px] font-semibold leading-none tracking-tight tabular-nums text-ink">{formatClock(eta)}</p>
        </div>
        <div className="pb-1 text-right">
          <p className="text-sm font-semibold text-ink">{t('arriveAround', { time: clockTime(s.now + eta * 1000) })}</p>
          <p className="text-[13px] text-muted">{t('distanceLeft', { d: formatDistance(left) })}</p>
        </div>
      </div>

      {/* Progress: the ambulance icon travels towards the pin */}
      <div className="relative mt-5 mb-1 flex items-center" aria-hidden>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-track">
          <div className="h-full rounded-full bg-accent-fill transition-[width] duration-1000 ease-linear" style={{ width: `${progress * 100}%` }} />
        </div>
        <span
          className="absolute top-1/2 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent-fill text-on-accent shadow-md ring-4 ring-panel transition-[left] duration-1000 ease-linear"
          style={{ left: `calc(14px + ${progress} * (100% - 50px))` }}
        >
          <Ambulance className="h-4 w-4" />
        </span>
        <span className="ml-2 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sos-soft text-sos">
          <MapPin className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3 border-t border-line pt-3.5">
        <div className="flex shrink-0 -space-x-2.5">
          {amb.crew.map((name) => (
            <Avatar key={name} name={name} size={34} />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-snug text-ink">{amb.crew.join(' & ')}</p>
          <p className="text-xs text-muted">
            {t('crewLabel')} · <span className="code">{amb.plate}</span>
          </p>
        </div>
        <button onClick={onCall} className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-accent-fill px-4 text-sm font-bold text-on-accent shadow-sm">
          <Phone className="h-4 w-4" aria-hidden />
          {t('callCrew')}
        </button>
      </div>
    </div>
  );
}

export function ArrivedCard() {
  const t = useT();
  return (
    <div className={`${CARD} p-5 text-center`}>
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ok-soft text-ok">
        <Check className="h-7 w-7" strokeWidth={3} aria-hidden />
      </span>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-ink">{t('stepArrived')}</p>
      <p className="mx-auto mt-1 max-w-[280px] text-[15px] leading-snug text-muted">{t('arrivedMsg')}</p>
      <button onClick={closePatientEmergency} className="mt-4 h-12 w-full rounded-xl border border-line bg-bg font-bold text-ink">
        {t('close')}
      </button>
    </div>
  );
}
