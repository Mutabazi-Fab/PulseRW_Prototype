/* Contact app – an open alert: where the person is, the ambulance status,
   what is known, and my answer ("I'm on my way" / "I can't come"). */
import { useState } from 'react';
import { Ambulance, CircleCheck, LifeBuoy, MessageSquare, Navigation, Phone } from 'lucide-react';
import { Polyline } from 'react-leaflet';
import { useSim } from '../../store/store';
import type { ContactAlert, TriageKey } from '../../store/types';
import { contactDistanceM, contactEtaSec, etaSec, findAmb, findHospital, findIncident, findPatient } from '../../store/selectors';
import { markContactArrived, respondComing, respondDecline } from '../../store/contactActions';
import { formatClock, formatDistance, formatEta, formatTime } from '../../lib/geo';
import { guideFor } from '../../lib/triage';
import { useT, type TKey } from '../../lib/i18n';
import BaseMap, { FitView } from '../../map/BaseMap';
import { AmbulanceMarker, ContactMarker, PersonMarker, RouteLine } from '../../map/Markers';
import GuidePlayer from '../firstaid/GuidePlayer';
import FakeCall from '../patient/components/FakeCall';

const TRIAGE: [TriageKey, TKey][] = [
  ['breathing', 'tBreathing'],
  ['conscious', 'tConscious'],
  ['bleeding', 'tBleeding'],
  ['roadAccident', 'tRoad'],
];

export default function AlertScreen({ alert, onDismiss }: { alert: ContactAlert; onDismiss: () => void }) {
  const s = useSim();
  const t = useT();
  const [guideOpen, setGuideOpen] = useState(false);
  const [calling, setCalling] = useState(false);
  const incident = findIncident(s, alert.incidentId);
  const patient = findPatient(s, alert.patientId);
  if (!incident || !patient) return null;

  const name = patient.fullName.split(' ')[0];
  const amb = findAmb(s, incident.ambulanceId);
  const hospital = findHospital(s, incident.hospitalId)?.name ?? '';
  const dist = contactDistanceM(alert, incident.location);
  const eta = contactEtaSec(alert, incident.location, s);
  const closed = incident.status === 'closed';
  const leftScene = ['transporting', 'at_hospital', 'closed'].includes(incident.status);

  const ambText =
    incident.status === 'closed' ? t('caClosed')
    : incident.status === 'at_hospital' ? t('caAmbHospital', { name, h: hospital })
    : incident.status === 'transporting' ? t('caAmbTransport', { name, h: hospital })
    : incident.status === 'on_scene' ? t('caAmbOnScene', { name })
    : amb ? t('caAmbOnWay', { a: amb.id, t: formatClock(etaSec(amb, s)) })
    : t('caAmbFinding');

  const points = [incident.location, alert.pos, ...(amb && !leftScene ? [amb.pos] : [])];
  const answers = TRIAGE.filter(([key]) => incident.triage[key] !== undefined);

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 bg-sos px-5 py-3 text-white">
        <p className="text-xs font-semibold text-white/80">{t('caAlert')}</p>
        <p className="text-xl font-bold leading-tight">{t('caNeedsHelp', { name: patient.fullName })}</p>
        <p className="text-sm text-white/90">
          {t(incident.source === 'crash_device' ? 'caCrashAt' : 'caSosAt', { time: formatTime(incident.createdAt), area: incident.area })}
        </p>
      </div>

      <div className="relative h-[230px] shrink-0">
        <BaseMap center={incident.location} zoom={14}>
          <PersonMarker pos={incident.location} big label={name} />
          {alert.route.length > 0 && (
            <Polyline positions={[alert.pos, ...alert.route]} pathOptions={{ color: '#1e7b3c', weight: 4, dashArray: '6 8' }} />
          )}
          <ContactMarker name={alert.contactName} pos={alert.pos} />
          {amb && !leftScene && <RouteLine amb={amb} />}
          {amb && !leftScene && <AmbulanceMarker amb={amb} now={s.now} />}
          <FitView points={points} watchKey={`${alert.id}-${alert.status}-${amb?.id ?? ''}`} />
        </BaseMap>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-4 pt-3">
        <p className="flex items-center gap-2 rounded-xl bg-accent-soft px-3 py-2.5 text-sm font-semibold text-accent-strong">
          <Ambulance className="h-5 w-5 shrink-0" aria-hidden />
          {ambText}
        </p>

        {/* My answer */}
        <div className="rounded-xl bg-panel p-4 ring-1 ring-line">
          {(alert.status === 'notified' || alert.status === 'seen') && !leftScene && (
            <>
              <p className="font-semibold text-ink">{t('caAway', { d: formatDistance(dist), t: formatEta(eta) })}</p>
              <p className="mt-1 text-sm text-muted">{t('caSafety', { name })}</p>
              <div className="mt-3 grid gap-2">
                <button onClick={() => respondComing(alert.id)} className="flex h-14 items-center justify-center gap-2 rounded-lg bg-ok text-lg font-bold text-white">
                  <Navigation className="h-5 w-5" aria-hidden />
                  {t('caComing')}
                </button>
                <button onClick={() => respondDecline(alert.id)} className="h-12 rounded-lg border-2 border-line font-bold text-ink">
                  {t('caCantCome')}
                </button>
              </div>
            </>
          )}
          {alert.status === 'coming' && (
            <>
              <p className="font-semibold text-ok">{t('caOnWay', { d: formatDistance(dist) })}</p>
              <p className="mt-0.5 text-sm text-muted">~{formatEta(eta)}</p>
              {!leftScene && (
                <button onClick={() => markContactArrived(alert.id)} className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-ok font-bold text-white">
                  <CircleCheck className="h-5 w-5" aria-hidden />
                  {t('caIArrived')}
                </button>
              )}
            </>
          )}
          {alert.status === 'arrived' && <p className="font-semibold text-ok">{t('caWithThem', { name })}</p>}
          {alert.status === 'declined' && <p className="text-ink">{t('caDeclinedMsg')}</p>}
          {leftScene && alert.status !== 'arrived' && hospital && (
            <p className="mt-2 text-sm font-semibold text-accent-strong">{t('caGoHospital')}: {hospital}</p>
          )}
        </div>

        <button onClick={() => setGuideOpen(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent-soft font-bold text-accent-strong ring-1 ring-accent/40">
          <LifeBuoy className="h-5 w-5" aria-hidden />
          {t('openGuide')}
        </button>

        {answers.length > 0 && (
          <div className="rounded-xl bg-panel p-4 ring-1 ring-line">
            <p className="text-sm font-bold text-ink">{t('caWhatWeKnow')}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {answers.map(([key, label]) => (
                <span key={key} className="rounded-full bg-hover px-2.5 py-1 text-sm text-ink ring-1 ring-line">
                  {t(label)}: <b>{incident.triage[key] ? t('yes') : t('no')}</b>
                </span>
              ))}
            </div>
          </div>
        )}

        <button onClick={() => setCalling(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border-2 border-line font-bold text-ink">
          <Phone className="h-5 w-5" aria-hidden />
          {t('caCall', { name })}
        </button>
        <p className="flex items-start gap-1.5 px-1 text-xs text-muted">
          <MessageSquare className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
          {t('caSms', { phone: alert.contactPhone })}
        </p>
        {closed && (
          <button onClick={onDismiss} className="h-12 w-full rounded-lg bg-accent-fill font-bold text-on-accent">
            {t('close')}
          </button>
        )}
      </div>

      {guideOpen && <GuidePlayer guideId={guideFor(incident.triage)} onClose={() => setGuideOpen(false)} />}
      {calling && <FakeCall who={patient.fullName} number={patient.phone} onEnd={() => setCalling(false)} />}
    </div>
  );
}
