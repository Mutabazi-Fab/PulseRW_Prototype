/* =====================================================================
   Patient profile for the crew, MOST URGENT FIRST:
   allergies → blood thinners & key medicines → conditions → pregnancy
   → blood type → implants / disabilities → insurance → contacts.
   ===================================================================== */
import type { ReactNode } from 'react';
import type { Incident, PatientProfile } from '../../store/types';
import { ageFrom } from '../../lib/geo';
import { isBloodThinner } from '../../lib/summary';
import { SelfReported } from '../../components/Badges';
import Avatar from '../../components/Avatar';
import { TriageChips } from '../dispatch/RequestQueue';

function Item({ title, tone = 'normal', children }: { title: string; tone?: 'danger' | 'warn' | 'normal'; children: ReactNode }) {
  const colors = { danger: 'bg-sos-soft ring-sos/25', warn: 'bg-warn-soft ring-warn/30', normal: 'bg-panel ring-line' };
  return (
    <div className={`rounded-xl p-3 ring-1 ${colors[tone]}`}>
      <div className="mb-1 flex items-center justify-between">
        <p className="text-xs font-semibold text-muted">{title}</p>
        <SelfReported />
      </div>
      <div className="text-[15px] text-ink">{children}</div>
    </div>
  );
}

const none = <span className="text-muted">None reported</span>;

export default function PatientProfileCard({ patient, incident }: { patient?: PatientProfile; incident: Incident }) {
  return (
    <div className="space-y-2 p-4">
      <p className="text-xs font-semibold text-muted">Patient</p>
      <Item title="Triage answers (from caller)">
        <TriageChips incident={incident} />
      </Item>

      {!patient ? (
        <p className="rounded-xl bg-bg p-3 text-sm text-muted">No profile linked – request made by a bystander for an unknown person.</p>
      ) : (
        <>
          <div className="flex items-center gap-3 py-1">
            <Avatar name={patient.fullName} photo={patient.photo} size={48} />
            <div>
              <p className="font-semibold text-ink">{patient.fullName}</p>
              <p className="text-sm text-muted">
                {patient.sex}, {ageFrom(patient.dob)} years · speaks {patient.language.toUpperCase()}
              </p>
            </div>
          </div>

          <Item title="Allergies" tone={patient.allergies.length ? 'danger' : 'normal'}>
            {patient.allergies.length
              ? patient.allergies.map((a) => (
                  <p key={a.name} className="font-bold text-sos">
                    {a.name} – {a.severity.toLowerCase()}
                  </p>
                ))
              : none}
          </Item>

          <Item title="Blood thinners & key medicines" tone={patient.medicines.some(isBloodThinner) ? 'warn' : 'normal'}>
            {patient.medicines.length
              ? [...patient.medicines]
                  .sort((a, b) => Number(isBloodThinner(b)) - Number(isBloodThinner(a)))
                  .map((m) => (
                    <p key={m} className={isBloodThinner(m) ? 'font-bold text-warn' : ''}>
                      {m}
                    </p>
                  ))
              : none}
          </Item>

          <Item title="Conditions">{patient.conditions.length ? patient.conditions.join(', ') : none}</Item>

          {patient.pregnant && (
            <Item title="Pregnancy" tone="warn">
              Pregnant{patient.pregnancyWeeks ? ` – ${patient.pregnancyWeeks} weeks` : ''}
            </Item>
          )}

          <Item title="Blood type">
            <span className="text-lg font-bold">{patient.bloodType || '—'}</span>{' '}
            <span className="text-sm text-muted">{patient.bloodConfirmed ? '(lab-confirmed)' : '(not lab-confirmed)'}</span>
          </Item>

          {(patient.implants.length > 0 || patient.disabilities.length > 0 || patient.history.length > 0) && (
            <Item title="Implants · disabilities · history">
              {patient.implants.length > 0 && <p>Implants: {patient.implants.join(', ')}</p>}
              {patient.disabilities.length > 0 && <p>Disabilities: {patient.disabilities.join(', ')}</p>}
              {patient.history.length > 0 && <p>Past: {patient.history.join(', ')}</p>}
            </Item>
          )}

          <Item title="Insurance">
            {patient.insurance} · <span className="font-mono">{patient.memberNumber}</span>
          </Item>

          <Item title="Emergency contacts">
            {patient.contacts.map((c) => (
              <p key={c.name + c.phone}>
                {c.name} ({c.relationship}) · <span className="font-mono">{c.phone}</span>
              </p>
            ))}
          </Item>
          {patient.usualHospital && <p className="px-1 text-xs text-muted">Usual hospital: {patient.usualHospital}</p>}
        </>
      )}
    </div>
  );
}
