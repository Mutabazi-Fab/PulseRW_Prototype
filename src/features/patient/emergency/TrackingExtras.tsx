/* Extra cards on the tracking screen:
   - live status of my emergency contacts (alert sent / seen / on the way / with you)
   - a "While you wait" checklist. */
import { useState } from 'react';
import { Check, CircleCheck, CircleX, Eye, Navigation, Send, type LucideIcon } from 'lucide-react';
import { useSim } from '../../../store/store';
import type { ContactAlert, Incident, ResponderStatus } from '../../../store/types';
import { alertsFor, contactDistanceM, contactEtaSec } from '../../../store/selectors';
import { formatDistance, formatEta } from '../../../lib/geo';
import { useT, type TKey } from '../../../lib/i18n';
import Avatar from '../../../components/Avatar';
import { CARD } from '../ui';

const STATUS: Record<ResponderStatus, { icon: LucideIcon; pill: string }> = {
  notified: { icon: Send, pill: 'bg-hover text-muted' },
  seen: { icon: Eye, pill: 'bg-accent-soft text-accent-strong' },
  coming: { icon: Navigation, pill: 'bg-ok-soft text-ok' },
  arrived: { icon: CircleCheck, pill: 'bg-ok text-white' },
  declined: { icon: CircleX, pill: 'bg-hover text-muted' },
};

function ContactLine({ alert, incident }: { alert: ContactAlert; incident: Incident }) {
  const t = useT();
  const s = useSim();
  const meta = STATUS[alert.status];
  const text = {
    notified: t('cNotified'),
    seen: t('cSeen'),
    coming: t('cComingTo', {
      d: formatDistance(contactDistanceM(alert, incident.location)),
      t: formatEta(contactEtaSec(alert, incident.location, s)),
    }),
    arrived: t('cArrivedTo'),
    declined: t('cDeclined'),
  }[alert.status];

  return (
    <li className="flex items-center gap-3 py-2.5">
      <div className="relative">
        <Avatar name={alert.contactName} size={42} />
        {(alert.status === 'coming' || alert.status === 'arrived') && (
          <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-ok ring-2 ring-panel" aria-hidden />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">
          {alert.contactName} <span className="font-normal text-muted">· {alert.relationship}</span>
        </p>
        <span className={`mt-1 inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${meta.pill}`}>
          <meta.icon className="h-3 w-3 shrink-0" aria-hidden />
          <span className="truncate">{text}</span>
        </span>
      </div>
    </li>
  );
}

export function ContactsStatus({ incident }: { incident: Incident }) {
  const t = useT();
  const s = useSim();
  const alerts = alertsFor(s, incident.id);
  // Only the patient sees their own contacts (not a bystander whose SOS was merged in).
  if (incident.forSomeoneElse || s.patientApp.patientId !== incident.patientId) return null;
  return (
    <div className={`${CARD} mt-3 px-4 pb-1.5 pt-3.5`}>
      <p className="font-semibold text-ink">{t('contactsTitle')}</p>
      {alerts.length ? (
        <ul className="divide-y divide-line">
          {alerts.map((a) => (
            <ContactLine key={a.id} alert={a} incident={incident} />
          ))}
        </ul>
      ) : (
        <p className="mb-2 mt-1 text-sm text-muted">{t('noContactsAlerted')}</p>
      )}
    </div>
  );
}

const WAIT_ITEMS: TKey[] = ['wait1', 'wait2', 'wait3', 'wait4', 'wait5'];

export function WaitChecklist() {
  const t = useT();
  const [done, setDone] = useState<TKey[]>([]);
  const toggle = (key: TKey) => setDone((d) => (d.includes(key) ? d.filter((k) => k !== key) : [...d, key]));
  const share = done.length / WAIT_ITEMS.length;

  return (
    <div className={`${CARD} mt-3 px-4 pb-2 pt-3.5`}>
      <div className="flex items-center justify-between">
        <p className="font-semibold text-ink">{t('waitTitle')}</p>
        <span className={`text-xs font-semibold tabular-nums ${share === 1 ? 'text-ok' : 'text-muted'}`}>
          {done.length}/{WAIT_ITEMS.length}
        </span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-track" aria-hidden>
        <div className="h-full rounded-full bg-ok transition-[width] duration-300" style={{ width: `${share * 100}%` }} />
      </div>
      <ul className="mt-1.5">
        {WAIT_ITEMS.map((key) => {
          const checked = done.includes(key);
          return (
            <li key={key}>
              <button onClick={() => toggle(key)} aria-pressed={checked} className="flex w-full items-center gap-3 py-2 text-left">
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition ${checked ? 'border-ok bg-ok text-white' : 'border-line bg-panel'}`}
                >
                  {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />}
                </span>
                <span className={`text-[15px] leading-snug transition ${checked ? 'text-muted line-through decoration-muted/60' : 'text-ink'}`}>{t(key)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
