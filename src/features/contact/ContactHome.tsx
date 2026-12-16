/* Contact app, no alert: who I am the emergency contact for, and my location. */
import { MapPin, ShieldCheck } from 'lucide-react';
import { useSim } from '../../store/store';
import { contactLogout, setContactLang } from '../../store/contactActions';
import { contactHome } from '../../data/contacts';
import { areaName } from '../../lib/geo';
import { useT } from '../../lib/i18n';
import Avatar from '../../components/Avatar';
import LanguageSwitch from '../../components/LanguageSwitch';
import BaseMap, { FitView } from '../../map/BaseMap';
import { ContactMarker } from '../../map/Markers';

export default function ContactHome({ phone }: { phone: string }) {
  const s = useSim();
  const t = useT();
  const people = s.patients.flatMap((p) =>
    p.contacts.filter((c) => c.phone === phone).map((c) => ({ patient: p, contact: c })),
  );
  const me = people[0]?.contact;
  const pos = contactHome(phone);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <div className="flex items-center gap-3">
          <Avatar name={me?.name ?? '?'} size={40} />
          <div>
            <p className="font-semibold text-ink">{me?.name}</p>
            <p className="text-xs text-muted">{t('caTitle')}</p>
          </div>
        </div>
        <LanguageSwitch value={s.contactApp.lang} onChange={setContactLang} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4">
        <p className="text-sm font-semibold text-muted">{t('caContactFor')}</p>
        <div className="mt-2 space-y-2">
          {people.map(({ patient, contact }) => (
            <div key={patient.id} className="flex items-center gap-3 rounded-xl bg-panel p-3 ring-1 ring-line">
              <Avatar name={patient.fullName} photo={patient.photo} size={44} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{patient.fullName}</p>
                <p className="text-sm text-muted">
                  {contact.relationship} · {patient.phone}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-xl bg-ok-soft p-4 ring-1 ring-ok/30">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-ok" aria-hidden />
          <p className="text-[15px] text-ink">{t('caNoAlerts', { name: people[0]?.patient.fullName.split(' ')[0] ?? '' })}</p>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl ring-1 ring-line">
          <div className="h-40">
            <BaseMap center={pos} zoom={14} interactive={false}>
              <ContactMarker name={me?.name ?? '?'} pos={pos} />
              <FitView points={[pos]} watchKey={phone} maxZoom={14} />
            </BaseMap>
          </div>
          <p className="flex items-center gap-1.5 bg-panel px-3 py-2 text-sm text-ink">
            <MapPin className="h-4 w-4 text-accent-strong" aria-hidden />
            <span className="font-semibold">{t('caMyPos')}:</span> {areaName(pos)}
            <span className="text-muted">· {t('simulatedGps')}</span>
          </p>
        </div>

        <button onClick={contactLogout} className="mt-6 h-12 w-full rounded-lg border-2 border-line font-bold text-muted">
          {t('logout')}
        </button>
      </div>
    </div>
  );
}
