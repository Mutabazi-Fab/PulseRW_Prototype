/* Tracking: live map on top, a rounded sheet over it with the status card
   (ETA, progress, crew, call), first aid, my emergency contacts,
   a "While you wait" checklist and the timeline. */
import { useState } from 'react';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { useSim } from '../../../store/store';
import type { Incident } from '../../../store/types';
import { alertsFor, findAmb } from '../../../store/selectors';
import { distanceM } from '../../../lib/geo';
import { guideFor } from '../../../lib/triage';
import { useT } from '../../../lib/i18n';
import { localGuide, useFirstAidText } from '../../firstaid/text';
import GuideIcon from '../../firstaid/GuideIcon';
import BaseMap, { FitView } from '../../../map/BaseMap';
import { AmbulanceMarker, ContactMarker, PersonMarker, RouteLine } from '../../../map/Markers';
import StatusTimeline from './StatusTimeline';
import { ArrivedCard, FindingCard, OnTheWayCard } from './TrackingHero';
import { ContactsStatus, WaitChecklist } from './TrackingExtras';
import FakeCall from '../components/FakeCall';
import { CARD } from '../ui';

const ARRIVING_M = 600;

export default function TrackingScreen({ incident, onOpenGuide }: { incident: Incident; onOpenGuide: () => void }) {
  const s = useSim();
  const t = useT();
  const firstAid = useFirstAidText();
  const [calling, setCalling] = useState(false);
  const amb = findAmb(s, incident.ambulanceId);
  const helpers = alertsFor(s, incident.id).filter((a) => a.status === 'coming' || a.status === 'arrived');

  const arrived = ['on_scene', 'transporting', 'at_hospital', 'closed'].includes(incident.status);
  const distance = amb ? distanceM(amb.pos, incident.location) : Infinity;
  const stage = arrived ? 4 : !amb ? 0 : distance < ARRIVING_M ? 3 : amb.route.length ? 2 : 1;
  const isMe = !incident.forSomeoneElse && s.patientApp.patientId === incident.patientId;
  const points = [incident.location, ...(amb ? [amb.pos] : []), ...helpers.map((h) => h.pos)];
  const guideId = guideFor(incident.triage);
  const guide = localGuide(guideId, firstAid);

  return (
    <div className="flex h-full flex-col bg-bg">
      {/* Map */}
      <div className="relative h-[300px] shrink-0">
        <BaseMap center={incident.location} zoom={15}>
          <PersonMarker pos={incident.location} big label={isMe ? t('mapYou') : t('mapPatient')} />
          {helpers.map((h) => (
            <ContactMarker key={h.id} name={h.contactName} pos={h.pos} />
          ))}
          {amb && <RouteLine amb={amb} />}
          {amb && <AmbulanceMarker amb={amb} now={s.now} />}
          <FitView points={points} watchKey={`${amb?.id ?? 'waiting'}-${helpers.map((h) => h.id).join()}`} padTop={56} />
        </BaseMap>
        <span className="pointer-events-none absolute right-3 top-3 tabular-nums z-[1000] rounded-full bg-panel/95 px-3 py-1 text-xs font-semibold text-ink shadow-sm ring-1 ring-line/60">
          {t('requestNumber', { n: incident.number })}
        </span>
      </div>

      {/* Sheet over the map */}
      <div className="no-scrollbar relative z-10 -mt-6 min-h-0 flex-1 overflow-y-auto rounded-t-[28px] bg-bg px-4 pb-6 shadow-[0_-12px_30px_-20px_rgba(15,26,42,0.45)]">
        <div className="mx-auto mb-3 mt-2.5 h-1 w-10 rounded-full bg-line" aria-hidden />

        {!amb && !arrived && <FindingCard number={incident.number} />}
        {amb && !arrived && <OnTheWayCard amb={amb} onCall={() => setCalling(true)} />}
        {arrived && <ArrivedCard />}

        <button onClick={onOpenGuide} className={`${CARD} mt-3 flex w-full items-center gap-3.5 p-3.5 text-left transition active:scale-[0.99]`}>
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ok-soft text-ok">
            <GuideIcon id={guideId} className="h-6 w-6" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-muted">{t('firstAidNow')}</span>
            <span className="block truncate font-semibold text-ink">{guide.title}</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden />
        </button>

        <ContactsStatus incident={incident} />
        {!arrived && <WaitChecklist />}

        <div className={`${CARD} mt-3 p-4`}>
          <p className="mb-3 font-semibold text-ink">{t('statusTitle')}</p>
          <StatusTimeline stage={stage} />
        </div>

        {Object.keys(incident.triage).length > 0 && (
          <p className="mt-3 flex items-start gap-1.5 px-1 text-xs leading-snug text-muted">
            <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
            {t('shared')}
          </p>
        )}
      </div>

      {calling && amb && <FakeCall who={`Crew · ${amb.id}`} number={amb.crew.join(' & ')} onEnd={() => setCalling(false)} />}
    </div>
  );
}
