/* "History" tab: my past requests (seed data) plus the ones made in this session. */
import { Gauge, Hospital, Smartphone, Users } from 'lucide-react';
import { useSim } from '../../../store/store';
import type { PatientProfile, Source } from '../../../store/types';
import { findHospital } from '../../../store/selectors';
import { formatDate } from '../../../lib/geo';
import { useT } from '../../../lib/i18n';

interface Row {
  id: string;
  date: number;
  area: string;
  source: Source;
  forSomeoneElse: boolean;
  ambulanceId?: string;
  responseMin?: number;
  outcome: 'hospital' | 'scene' | 'open';
  hospital?: string;
}

export default function HistoryScreen({ me }: { me: PatientProfile }) {
  const t = useT();
  const s = useSim();

  const live: Row[] = s.incidents
    .filter((i) => i.reporterId === me.id || i.patientId === me.id)
    .map((i) => {
      const hospital = findHospital(s, i.hospitalId)?.name;
      const done = ['transporting', 'at_hospital', 'closed'].includes(i.status);
      return {
        id: i.id,
        date: i.createdAt,
        area: i.area,
        source: i.source,
        forSomeoneElse: i.forSomeoneElse,
        ambulanceId: i.ambulanceId,
        responseMin: i.arrivedAt ? Math.max(1, Math.round((i.arrivedAt - i.createdAt) / 60000)) : undefined,
        outcome: hospital && done ? 'hospital' : i.status === 'closed' ? 'scene' : 'open',
        hospital,
      };
    });
  const past: Row[] = s.pastRequests
    .filter((p) => p.patientId === me.id)
    .map((p) => ({ ...p, outcome: p.hospital ? 'hospital' : 'scene' }));
  const rows = [...live, ...past].sort((a, b) => b.date - a.date);

  return (
    <div className="h-full overflow-y-auto px-4 pb-6 pt-4">
      <h1 className="text-2xl font-semibold text-ink">{t('myRequests')}</h1>
      {rows.length === 0 && <p className="mt-4 text-muted">{t('noRequests')}</p>}

      <div className="mt-4 space-y-3">
        {rows.map((r) => {
          const Icon = r.source === 'crash_device' ? Gauge : r.forSomeoneElse ? Users : Smartphone;
          const label = r.source === 'crash_device' ? t('crashSource') : r.forSomeoneElse ? t('forOther') : t('forMe');
          return (
            <div key={r.id} className="rounded-xl bg-panel p-4 ring-1 ring-line">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-soft text-accent-strong">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  {label}
                </p>
                <p className="text-sm text-muted">{formatDate(r.date)}</p>
              </div>
              <p className="mt-2 text-sm text-ink">
                {r.area}
                {r.ambulanceId && (
                  <>
                    {' · '}
                    <span className="code">{r.ambulanceId}</span>
                  </>
                )}
              </p>
              <p className={`mt-1 flex items-center gap-1.5 text-sm font-medium ${r.outcome === 'open' ? 'text-warn' : 'text-ok'}`}>
                {r.outcome === 'hospital' && <Hospital className="h-4 w-4" aria-hidden />}
                {r.outcome === 'hospital' ? t('takenTo', { h: r.hospital ?? '' }) : r.outcome === 'scene' ? t('treatedOnScene') : t('inProgress')}
              </p>
              {r.responseMin !== undefined && <p className="mt-0.5 text-xs text-muted">{t('arrivedIn', { n: r.responseMin })}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
