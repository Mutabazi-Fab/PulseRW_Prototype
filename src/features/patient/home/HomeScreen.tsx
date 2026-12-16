/* Home: greeting + hold-to-send SOS on a white top sheet, then quick
   actions, profile readiness, "around you" and emergency contacts. */
import { useState } from 'react';
import { useSim } from '../../../store/store';
import { setLang } from '../../../store/actions';
import type { PatientProfile } from '../../../store/types';
import { useT, type TKey } from '../../../lib/i18n';
import { placeName } from '../../../lib/geo';
import Avatar from '../../../components/Avatar';
import LanguageSwitch from '../../../components/LanguageSwitch';
import SosHoldButton from './SosHoldButton';
import { ContactsCard, LocationCard, QuickActions, ReadinessCard } from './HomeCards';
import SosConfirm from './SosConfirm';
import FakeCall from '../components/FakeCall';

type Props = { me: PatientProfile; onEditProfile: () => void; onOpenTab: (tab: 'learn' | 'profile') => void };

function greeting(now: number): TKey {
  const hour = new Date(now).getHours();
  return hour < 12 ? 'goodMorning' : hour < 18 ? 'goodAfternoon' : 'goodEvening';
}

export default function HomeScreen({ me, onEditProfile, onOpenTab }: Props) {
  const t = useT();
  const s = useSim();
  const [confirming, setConfirming] = useState(false);
  const [calling, setCalling] = useState(false);

  return (
    <div className="relative h-full">
      <div className="no-scrollbar h-full overflow-y-auto pb-6">
        {/* Top sheet */}
        <section className="rounded-b-[32px] bg-panel px-5 pb-5 pt-3 shadow-[0_10px_30px_-18px_rgba(15,26,42,0.35)]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={me.fullName} photo={me.photo} size={44} />
              <div className="min-w-0">
                <p className="text-[13px] text-muted">{t(greeting(s.now))},</p>
                <p className="truncate text-xl font-semibold tracking-tight text-ink">{me.fullName.split(' ')[0]}</p>
              </div>
            </div>
            <LanguageSwitch size="sm" value={s.patientApp.lang} onChange={setLang} />
          </div>

          <div className="mt-4 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-ok-soft px-3 py-1 text-xs font-semibold text-ok">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
              </span>
              {t('locationOn')} · {t('nearPlace', { p: placeName(s.patientApp.gps) })}
            </span>
          </div>

          <div className="mt-1 flex justify-center">
            <SosHoldButton onConfirm={() => setConfirming(true)} />
          </div>
        </section>

        <div className="space-y-3 px-4 pt-4">
          <QuickActions onCall={() => setCalling(true)} onFirstAid={() => onOpenTab('learn')} onMedicalId={() => onOpenTab('profile')} />
          <ReadinessCard me={me} onComplete={onEditProfile} />
          <p className="px-1 pt-2 text-[13px] font-semibold text-muted">{t('aroundYou')}</p>
          <LocationCard />
          <ContactsCard me={me} onAdd={onEditProfile} />
        </div>
      </div>

      {confirming && <SosConfirm onClose={() => setConfirming(false)} />}
      {calling && <FakeCall who="912 · Emergency" number="912" onEnd={() => setCalling(false)} />}
    </div>
  );
}
