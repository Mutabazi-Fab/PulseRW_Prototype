/* "Profile" tab: header, Medical ID card, the other details, edit / log out. */
import type { ReactNode } from 'react';
import type { PatientProfile } from '../../../store/types';
import Avatar from '../../../components/Avatar';
import { formatDate } from '../../../lib/geo';
import { useT } from '../../../lib/i18n';
import { patientLogout } from '../../../store/actions';
import MedicalIdCard from './MedicalIdCard';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 py-2.5">
      <p className="w-28 shrink-0 text-sm font-semibold text-muted">{label}</p>
      <div className="min-w-0 flex-1 text-[15px] text-ink">{children}</div>
    </div>
  );
}

export default function ProfileView({ me, onEdit }: { me: PatientProfile; onEdit: () => void }) {
  const t = useT();
  const list = (items: string[]) => (items.length ? items.join(', ') : <span className="text-muted">{t('none')}</span>);

  return (
    <div className="h-full overflow-y-auto px-4 pb-6 pt-4">
      <div className="flex items-center gap-4 px-1">
        <Avatar name={me.fullName} photo={me.photo} size={60} />
        <div className="min-w-0">
          <p className="text-xl font-semibold text-ink">{me.fullName}</p>
          <p className="text-sm text-muted">{me.phone}</p>
          <p className="mt-0.5 text-xs font-semibold text-accent-strong">
            {t('lastUpdated')}: {formatDate(me.updatedAt)}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <MedicalIdCard me={me} />
      </div>

      <div className="mt-4 divide-y divide-line rounded-xl bg-panel px-4 ring-1 ring-line">
        <Row label={t('historyLabel')}>{list(me.history)}</Row>
        <Row label={t('implants')}>{list(me.implants)}</Row>
        <Row label={t('disabilities')}>{list(me.disabilities)}</Row>
        <Row label={t('insurance')}>
          {me.insurance ? `${me.insurance} · ${me.memberNumber}` : list([])}
        </Row>
        <Row label={t('contactsLabel')}>
          {me.contacts.length
            ? me.contacts.map((c) => (
                <p key={c.phone + c.name}>
                  {c.name} ({c.relationship}) · {c.phone}
                </p>
              ))
            : list([])}
        </Row>
        <Row label={t('usualHospital')}>{me.usualHospital || '—'}</Row>
      </div>

      <p className="mt-3 px-2 text-xs text-muted">{t('selfReported')}</p>

      <div className="mt-4 grid gap-3">
        <button onClick={onEdit} className="h-14 rounded-lg bg-accent-fill text-lg font-bold text-on-accent">
          {t('editProfile')}
        </button>
        <button onClick={patientLogout} className="h-12 rounded-lg border-2 border-line font-bold text-muted">
          {t('logout')}
        </button>
      </div>
    </div>
  );
}
