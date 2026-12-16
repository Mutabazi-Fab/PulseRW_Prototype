/* =====================================================================
   CONTACT APP (family member's phone). When someone who listed you as
   an emergency contact sends an SOS (or their crash device fires), the
   phone rings and shows their location, the ambulance status and what
   is known. You can answer "I'm on my way" or "I can't come".
   Has its own language (EN / RW / FR), separate from the Patient app.
   ===================================================================== */
import { useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import { useSim } from '../../store/store';
import { findPatient } from '../../store/selectors';
import { markAlertSeen } from '../../store/contactActions';
import { LangContext, useT } from '../../lib/i18n';
import { playContactAlert } from '../../lib/sound';
import ContactLogin from './ContactLogin';
import ContactHome from './ContactHome';
import AlertScreen from './AlertScreen';

const MAX_RINGS = 5;

function Inner() {
  const s = useSim();
  const t = useT();
  const phone = s.contactApp.phone;
  const [dismissed, setDismissed] = useState<string[]>([]);
  const alert = phone ? s.contactAlerts.find((a) => a.contactPhone === phone && !dismissed.includes(a.id)) : undefined;
  const ringingId = alert?.status === 'notified' ? alert.id : null;

  // Ring a few times until the alert is opened.
  useEffect(() => {
    if (!ringingId) return;
    let rings = 1;
    playContactAlert();
    const id = setInterval(() => {
      if (++rings > MAX_RINGS) return clearInterval(id);
      playContactAlert();
    }, 1800);
    return () => clearInterval(id);
  }, [ringingId]);

  if (!phone) return <ContactLogin />;
  if (!alert) return <ContactHome phone={phone} />;

  const patient = findPatient(s, alert.patientId);
  return (
    <div className="relative h-full">
      <AlertScreen alert={alert} onDismiss={() => setDismissed([...dismissed, alert.id])} />
      {ringingId && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-sos-strong/95 p-8 text-center text-white">
          <span className="blink grid h-24 w-24 place-items-center rounded-full bg-white/15">
            <BellRing className="h-12 w-12" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-semibold text-white/80">{t('caAlert')}</p>
            <p className="mt-1 text-3xl font-bold leading-tight">{t('caNeedsHelp', { name: patient?.fullName ?? '' })}</p>
          </div>
          <button onClick={() => markAlertSeen(alert.id)} className="h-16 w-full rounded-xl bg-white text-xl font-bold text-sos">
            {t('caOpenAlert')}
          </button>
        </div>
      )}
    </div>
  );
}

export default function ContactApp() {
  const lang = useSim().contactApp.lang;
  return (
    <LangContext.Provider value={lang}>
      <Inner />
    </LangContext.Provider>
  );
}
