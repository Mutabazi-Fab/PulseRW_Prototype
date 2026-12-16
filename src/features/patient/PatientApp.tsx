/* =====================================================================
   PATIENT APP (mobile) – decides which screen to show:
   intro + consent / sign up / profile wizard / emergency (triage +
   tracking) / main tabs (Home, First aid, History, Profile).
   ===================================================================== */
import { useState } from 'react';
import { History, House, LifeBuoy, UserRound, type LucideIcon } from 'lucide-react';
import { useSim } from '../../store/store';
import { findPatient } from '../../store/selectors';
import { patientLogin, saveProfile } from '../../store/actions';
import type { PatientProfile } from '../../store/types';
import { useT, type TKey } from '../../lib/i18n';
import Onboarding from './onboarding/Onboarding';
import AuthScreen from './auth/AuthScreen';
import ProfileWizard from './profile/ProfileWizard';
import ProfileView from './profile/ProfileView';
import { emptyProfile } from './profile/options';
import HomeScreen from './home/HomeScreen';
import HistoryScreen from './history/HistoryScreen';
import EmergencyFlow from './emergency/EmergencyFlow';
import GuideLibrary from '../firstaid/GuideLibrary';

type Tab = 'home' | 'learn' | 'history' | 'profile';

const TABS: { id: Tab; icon: LucideIcon; label: TKey }[] = [
  { id: 'home', icon: House, label: 'home' },
  { id: 'learn', icon: LifeBuoy, label: 'learn' },
  { id: 'history', icon: History, label: 'history' },
  { id: 'profile', icon: UserRound, label: 'profile' },
];

export default function PatientApp() {
  const s = useSim();
  const t = useT();
  const [wizard, setWizard] = useState<{ draft: PatientProfile; isNew: boolean } | null>(null);
  const [tab, setTab] = useState<Tab>('home');
  const me = findPatient(s, s.patientApp.patientId);
  const activeIncident = s.patientApp.activeIncidentId;

  if (wizard) {
    return (
      <ProfileWizard
        initial={wizard.draft}
        isNew={wizard.isNew}
        onCancel={() => setWizard(null)}
        onDone={(profile) => {
          saveProfile(profile);
          patientLogin(profile.id);
          setWizard(null);
          setTab('home');
        }}
      />
    );
  }

  if (!me && !s.patientApp.onboarded) return <Onboarding />;
  if (!me) return <AuthScreen onSignUp={(name, phone) => setWizard({ draft: emptyProfile(name, phone), isNew: true })} />;

  if (activeIncident) return <EmergencyFlow key={activeIncident} incidentId={activeIncident} />;

  const editProfile = () => setWizard({ draft: me, isNew: false });

  return (
    <div className="flex h-full flex-col bg-bg">
      <div className="relative min-h-0 flex-1">
        {tab === 'home' && <HomeScreen me={me} onEditProfile={editProfile} onOpenTab={setTab} />}
        {tab === 'learn' && <GuideLibrary />}
        {tab === 'history' && <HistoryScreen me={me} />}
        {tab === 'profile' && <ProfileView me={me} onEdit={editProfile} />}
      </div>
      <nav className="grid shrink-0 grid-cols-4 border-t border-line/70 bg-panel pb-3">
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-w-0 flex-col items-center gap-1 px-1 pt-2 text-[11px] font-semibold tracking-tight ${active ? 'text-accent-strong' : 'text-muted'}`}
            >
              <span className={`grid h-8 w-14 place-items-center rounded-full transition ${active ? 'bg-accent-soft' : ''}`}>
                <item.icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.4 : 2} aria-hidden />
              </span>
              {t(item.label)}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
