/* Medical ID: the key facts a crew or helper needs at a glance, plus a QR code.
   The QR holds a short text summary (prototype). A real app would use a
   secure link instead of putting the data in the code. */
import { useState } from 'react';
import { HeartPulse, Phone, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { PatientProfile } from '../../../store/types';
import { ageFrom } from '../../../lib/geo';
import { useT } from '../../../lib/i18n';

function Chips({ items, tone }: { items: string[]; tone: 'danger' | 'plain' }) {
  const t = useT();
  if (!items.length) return <p className="text-sm text-muted">{t('none')}</p>;
  const cls = tone === 'danger' ? 'bg-sos-soft text-sos ring-sos/25' : 'bg-hover text-ink ring-line';
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span key={item} className={`rounded-full px-2.5 py-1 text-sm font-semibold ring-1 ${cls}`}>
          {item}
        </span>
      ))}
    </div>
  );
}

function qrText(me: PatientProfile) {
  const contact = me.contacts[0];
  return [
    'PulseRW Medical ID (prototype)',
    me.fullName,
    `Blood: ${me.bloodType || '?'}`,
    `Allergies: ${me.allergies.map((a) => `${a.name} (${a.severity})`).join(', ') || 'none'}`,
    `Conditions: ${me.conditions.join(', ') || 'none'}`,
    `Medicines: ${me.medicines.join(', ') || 'none'}`,
    contact ? `ICE: ${contact.name} ${contact.phone}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export default function MedicalIdCard({ me }: { me: PatientProfile }) {
  const t = useT();
  const [showQr, setShowQr] = useState(false);
  const age = ageFrom(me.dob);
  const blood = me.bloodType && me.bloodType !== "Don't know" ? me.bloodType : '?';
  const contact = me.contacts.find((c) => c.name.trim());

  return (
    <div className="overflow-hidden rounded-xl bg-panel ring-1 ring-line">
      <div className="flex items-center gap-2 bg-sos-soft px-4 py-2.5 text-sos">
        <HeartPulse className="h-5 w-5" aria-hidden />
        <p className="font-bold">{t('medicalId')}</p>
        <p className="ml-auto text-sm font-semibold">
          {me.sex}
          {age !== undefined && ` · ${t('years', { n: age })}`}
        </p>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex gap-3">
          <div className="grid w-24 shrink-0 place-items-center rounded-lg bg-sos-soft py-2 text-center ring-1 ring-sos/25">
            <p className="text-3xl font-bold text-sos">{blood}</p>
            <p className="text-[11px] font-semibold text-muted">
              {t('bloodType')}
              <br />
              {me.bloodType && blood !== '?' ? (me.bloodConfirmed ? t('labConfirmed') : t('notConfirmed')) : ''}
            </p>
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-xs font-bold text-muted">{t('allergies')}</p>
            <Chips tone="danger" items={me.allergies.map((a) => `${a.name} · ${a.severity.toLowerCase()}`)} />
          </div>
        </div>
        <div>
          <p className="mb-1 text-xs font-bold text-muted">{t('conditions')}</p>
          <Chips tone="plain" items={me.pregnant ? [...me.conditions, `${t('pregnancy')}${me.pregnancyWeeks ? ` · ${t('weeks', { n: me.pregnancyWeeks })}` : ''}`] : me.conditions} />
        </div>
        <div>
          <p className="mb-1 text-xs font-bold text-muted">{t('medicines')}</p>
          <Chips tone="plain" items={me.medicines} />
        </div>
        {contact && (
          <p className="flex items-center gap-2 rounded-lg bg-hover px-3 py-2 text-sm text-ink">
            <Phone className="h-4 w-4 shrink-0 text-accent-strong" aria-hidden />
            <span className="font-semibold">ICE</span> {contact.name} ({contact.relationship}) · {contact.phone}
          </p>
        )}

        <button onClick={() => setShowQr(!showQr)} className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-line py-2.5 font-bold text-ink">
          <QrCode className="h-5 w-5" aria-hidden />
          {showQr ? t('hideQr') : t('showQr')}
        </button>
        {showQr && (
          <div className="slide-up flex flex-col items-center gap-2">
            <div className="rounded-lg bg-white p-3 ring-1 ring-line">
              <QRCodeSVG value={qrText(me)} size={176} level="M" />
            </div>
            <p className="text-center text-xs text-muted">{t('qrNote')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
