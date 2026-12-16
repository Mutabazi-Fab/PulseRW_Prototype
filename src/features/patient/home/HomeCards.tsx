/* Cards under the SOS button: quick actions, profile readiness,
   "around you" (map, nearest hospital, ambulances) and emergency contacts. */
import { Ambulance, BellRing, Check, ChevronRight, HeartPulse, Hospital, LifeBuoy, MapPin, Phone, UserPlus, type LucideIcon } from 'lucide-react';
import { useSim } from '../../../store/store';
import type { PatientProfile } from '../../../store/types';
import { hospitalsByDistance, isLocationUnknown } from '../../../store/selectors';
import { useT, type TKey } from '../../../lib/i18n';
import { readiness } from '../../../lib/readiness';
import { distanceM, formatDistance, placeName } from '../../../lib/geo';
import BaseMap, { FitView } from '../../../map/BaseMap';
import { HospitalMarker, PersonMarker } from '../../../map/Markers';
import Avatar from '../../../components/Avatar';
import { CARD } from '../ui';

const GPS_ACCURACY_M = 8; // simulated
const NEARBY_M = 5000;

/* ---------- Quick actions ---------- */

type Action = { icon: LucideIcon; label: TKey; tone: string; onClick: () => void };

export function QuickActions({ onCall, onFirstAid, onMedicalId }: { onCall: () => void; onFirstAid: () => void; onMedicalId: () => void }) {
  const t = useT();
  const actions: Action[] = [
    { icon: Phone, label: 'call912', tone: 'bg-hover text-ink', onClick: onCall },
    { icon: LifeBuoy, label: 'learn', tone: 'bg-ok-soft text-ok', onClick: onFirstAid },
    { icon: HeartPulse, label: 'medicalId', tone: 'bg-accent-soft text-accent-strong', onClick: onMedicalId },
  ];
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {actions.map((a) => (
        <button key={a.label} onClick={a.onClick} className={`${CARD} flex flex-col items-center gap-2 px-1.5 py-3.5 transition active:scale-[0.97]`}>
          <span className={`grid h-11 w-11 place-items-center rounded-xl ${a.tone}`}>
            <a.icon className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-center text-[13px] font-semibold leading-tight text-ink">{t(a.label)}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Profile readiness ---------- */

function ProgressRing({ percent, done }: { percent: number; done: boolean }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const color = done ? 'var(--status-available)' : 'var(--accent-strong)';
  return (
    <div className="relative grid h-14 w-14 shrink-0 place-items-center">
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--track)" strokeWidth="5" />
        <circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)} />
      </svg>
      {done ? <Check className="h-5 w-5 text-ok" strokeWidth={3} aria-hidden /> : <span className="text-[13px] font-bold tabular-nums text-ink">{percent}%</span>}
    </div>
  );
}

export function ReadinessCard({ me, onComplete }: { me: PatientProfile; onComplete: () => void }) {
  const t = useT();
  const { percent, missing } = readiness(me, useSim().now);
  const done = missing.length === 0;

  return (
    <button onClick={onComplete} className={`${CARD} flex w-full items-center gap-3.5 p-3.5 text-left transition active:scale-[0.99]`}>
      <ProgressRing percent={done ? 100 : percent} done={done} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{done ? t('profileReady') : t('profileTitle')}</p>
        <p className="mt-0.5 text-[13px] leading-snug text-muted">{done ? t('profileReadyText') : t(missing[0])}</p>
      </div>
      {done ? (
        <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden />
      ) : (
        <span className="shrink-0 rounded-full bg-accent-fill px-3 py-1.5 text-xs font-bold text-on-accent">{t('completeProfile')}</span>
      )}
    </button>
  );
}

/* ---------- Around you ---------- */

export function LocationCard() {
  const t = useT();
  const s = useSim();
  const gps = s.patientApp.gps;
  const nearest = hospitalsByDistance(s, gps)[0];
  const nearby = s.ambulances.filter(
    (a) => a.status === 'available' && !isLocationUnknown(a, s.now) && distanceM(a.pos, gps) <= NEARBY_M,
  ).length;
  const points = nearest ? [gps, nearest.hospital.pos] : [gps];

  return (
    <div className={`${CARD} overflow-hidden`}>
      <div className="relative h-40">
        <BaseMap center={gps} zoom={15} interactive={false}>
          <PersonMarker pos={gps} />
          {nearest && <HospitalMarker hospital={nearest.hospital} />}
          <FitView points={points} watchKey={gps.join(',')} maxZoom={15} padTop={64} />
        </BaseMap>
        <div className="pointer-events-none absolute left-3 top-3 z-[1000] rounded-xl bg-panel/95 px-3 py-1.5 shadow-sm ring-1 ring-line/60">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
            <MapPin className="h-3.5 w-3.5 text-accent-strong" aria-hidden />
            {t('nearPlace', { p: placeName(gps) })}
          </p>
          <p className="text-[11px] text-muted">
            {t('gpsAccuracy', { m: GPS_ACCURACY_M })} · {t('simulatedGps')}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 divide-x divide-line border-t border-line">
        <div className="min-w-0 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
            <Hospital className="h-3.5 w-3.5" aria-hidden />
            {t('nearestHospital')}
          </p>
          {nearest && (
            <>
              <p className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-ink">{nearest.hospital.name}</p>
              <p className="code mt-0.5 text-xs font-semibold text-accent-strong">{formatDistance(nearest.distM)}</p>
            </>
          )}
        </div>
        <div className="min-w-0 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
            <Ambulance className="h-3.5 w-3.5" aria-hidden />
            {t('ambulancesWord')}
          </p>
          <p className="mt-0.5 text-3xl font-semibold tabular-nums tracking-tight text-ok">{nearby}</p>
          <p className="text-xs leading-snug text-muted">{t('ambAvailable')}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Emergency contacts ---------- */

export function ContactsCard({ me, onAdd }: { me: PatientProfile; onAdd: () => void }) {
  const t = useT();
  const contacts = me.contacts.filter((c) => c.name.trim());

  return (
    <div className={`${CARD} p-4`}>
      <div className="flex items-center justify-between">
        <p className="font-semibold text-ink">{t('myContacts')}</p>
        {contacts.length > 0 && (
          <button onClick={onAdd} className="text-sm font-semibold text-accent-strong">
            {t('edit')}
          </button>
        )}
      </div>

      {contacts.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {contacts.map((c) => (
            <li key={c.phone + c.name} className="flex items-center gap-3">
              <Avatar name={c.name} size={42} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{c.name}</p>
                <p className="truncate text-xs text-muted">
                  {c.relationship} · <span className="tabular-nums">{c.phone}</span>
                </p>
              </div>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-strong" title={t('contactsNote')}>
                <BellRing className="h-4 w-4" aria-hidden />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <button
          onClick={onAdd}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line py-3 text-sm font-bold text-accent-strong"
        >
          <UserPlus className="h-4 w-4" aria-hidden />
          {t('addContact')}
        </button>
      )}

      <p className="mt-3 rounded-lg bg-bg px-3 py-2 text-xs leading-snug text-muted">
        {contacts.length ? t('contactsNote') : t('noContacts')}
      </p>
    </div>
  );
}
