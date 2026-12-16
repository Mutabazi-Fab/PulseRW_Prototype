/* First start: 3 short intro screens, then location + data-sharing consent. */
import { useState } from 'react';
import { Check, HeartPulse, MapPin, Siren, Users, type LucideIcon } from 'lucide-react';
import { useSim } from '../../../store/store';
import { finishOnboarding, setLang } from '../../../store/actions';
import { useT, type TKey } from '../../../lib/i18n';
import Logo from '../../../components/Logo';
import LanguageSwitch from '../../../components/LanguageSwitch';

const SLIDES: { icon: LucideIcon; title: TKey; text: TKey; tone: string }[] = [
  { icon: Siren, title: 'obTitle1', text: 'obText1', tone: 'bg-sos-soft text-sos' },
  { icon: HeartPulse, title: 'obTitle2', text: 'obText2', tone: 'bg-accent-soft text-accent-strong' },
  { icon: Users, title: 'obTitle3', text: 'obText3', tone: 'bg-ok-soft text-ok' },
];

function Consent({ checked, onToggle, icon: Icon, text }: { checked: boolean; onToggle: () => void; icon: LucideIcon; text: string }) {
  return (
    <button onClick={onToggle} className={`flex w-full items-start gap-3 rounded-xl p-4 text-left ring-2 ${checked ? 'bg-accent-soft ring-accent' : 'bg-panel ring-line'}`}>
      <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 ${checked ? 'border-accent bg-accent-fill text-on-accent' : 'border-line'}`}>
        {checked && <Check className="h-4 w-4" aria-hidden />}
      </span>
      <span className="flex-1 text-[15px] text-ink">{text}</span>
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted" aria-hidden />
    </button>
  );
}

export default function Onboarding() {
  const t = useT();
  const lang = useSim().patientApp.lang;
  const [page, setPage] = useState(0);
  const [location, setLocation] = useState(false);
  const [share, setShare] = useState(false);
  const slide = SLIDES[page];

  return (
    <div className="flex h-full flex-col px-6 pb-6 pt-4">
      <div className="flex items-center justify-between">
        <Logo />
        <LanguageSwitch value={lang} onChange={setLang} />
      </div>

      {slide ? (
        <div key={page} className="slide-up flex flex-1 flex-col items-center justify-center text-center">
          <span className={`grid h-28 w-28 place-items-center rounded-full ${slide.tone}`}>
            <slide.icon className="h-14 w-14" aria-hidden />
          </span>
          <h1 className="mt-8 text-3xl font-semibold leading-tight text-ink">{t(slide.title)}</h1>
          <p className="mt-3 text-lg text-muted">{t(slide.text)}</p>
        </div>
      ) : (
        <div className="slide-up flex flex-1 flex-col justify-center gap-3">
          <h1 className="text-3xl font-semibold text-ink">{t('obConsentTitle')}</h1>
          <Consent checked={location} onToggle={() => setLocation(!location)} icon={MapPin} text={t('obLocation')} />
          <Consent checked={share} onToggle={() => setShare(!share)} icon={HeartPulse} text={t('obShare')} />
          <p className="px-1 text-sm text-muted">{t('obPrivacy')}</p>
        </div>
      )}

      <div className="flex justify-center gap-2 py-5" aria-hidden>
        {[...SLIDES, null].map((_, i) => (
          <span key={i} className={`h-2 rounded-full transition-all ${i === page ? 'w-6 bg-accent-fill' : 'w-2 bg-line'}`} />
        ))}
      </div>

      {slide ? (
        <div className="grid grid-cols-2 gap-3">
          <button onClick={finishOnboarding} className="h-14 rounded-lg font-bold text-muted">
            {t('obSkip')}
          </button>
          <button onClick={() => setPage(page + 1)} className="h-14 rounded-lg bg-accent-fill text-lg font-bold text-on-accent">
            {t('next')}
          </button>
        </div>
      ) : (
        <button
          disabled={!location || !share}
          onClick={finishOnboarding}
          className="h-14 rounded-lg bg-accent-fill text-lg font-bold text-on-accent disabled:bg-line disabled:text-muted"
        >
          {t('obStart')}
        </button>
      )}
    </div>
  );
}
