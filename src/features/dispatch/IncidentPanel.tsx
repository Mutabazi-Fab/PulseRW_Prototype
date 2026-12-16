/* Right panel when a request is selected: patient summary, crash info, assigning. */
import type { ReactNode } from 'react';
import { Lock, X } from 'lucide-react';
import { useSim } from '../../store/store';
import type { Incident } from '../../store/types';
import { etaSec, findAmb, findHospital, findPatient } from '../../store/selectors';
import { selectIncident } from '../../store/actions';
import { ageFrom, formatEta, formatTime } from '../../lib/geo';
import { priorityOf } from '../../lib/triage';
import { isBloodThinner } from '../../lib/summary';
import { PriorityTag, SourceTag, StatusBadge } from '../../components/Badges';
import Avatar from '../../components/Avatar';
import { TriageChips } from './RequestQueue';
import AssignBox from './AssignBox';
import ContactsSection from './ContactsSection';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-b border-line px-4 py-3">
      <p className="mb-2 text-xs font-semibold text-muted">{title}</p>
      {children}
    </div>
  );
}

export default function IncidentPanel({ incident }: { incident: Incident }) {
  const s = useSim();
  const patient = findPatient(s, incident.patientId);
  const reporter = findPatient(s, incident.reporterId);
  const amb = findAmb(s, incident.ambulanceId);
  const hospital = findHospital(s, incident.hospitalId);
  const crash = incident.crash;

  return (
    <div>
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-panel px-4 py-3">
        <div>
          <p className="text-lg font-semibold text-ink">Request <span className="code">#{incident.number}</span></p>
          <p className="text-xs text-muted">
            <span className="code">{formatTime(incident.createdAt)}</span> · {incident.area}
          </p>
        </div>
        <button onClick={() => selectIncident(null)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-muted hover:bg-hover">
          <X className="h-4 w-4" aria-hidden />
          Close
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-4 pt-3">
        <PriorityTag priority={priorityOf(incident)} />
        <SourceTag source={incident.source} />
        <span className="text-xs text-muted">priority suggested from triage</span>
      </div>

      {crash && (
        <div className="mx-4 mt-3 rounded-xl bg-sos-soft p-3 ring-1 ring-sos/25">
          <p className="font-semibold text-sos">
            {incident.confirmedByBystander ? 'Crash confirmed by a bystander' : 'Possible accident - unconfirmed'}
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-panel p-1.5">
              <p className="text-[10px] font-semibold text-muted">Impact</p>
              <p className="text-lg font-bold text-sos">{crash.impactG} g</p>
            </div>
            <div className="rounded-lg bg-panel p-1.5">
              <p className="text-[10px] font-semibold text-muted">Speed before</p>
              <p className="text-lg font-bold text-sos">{crash.speedKmh} km/h</p>
            </div>
            <div className="rounded-lg bg-panel p-1.5">
              <p className="text-[10px] font-semibold text-muted">Vehicle</p>
              <p className="text-base font-bold text-sos">{crash.vehicle === 'motorbike' ? 'Motorbike' : 'Car'}</p>
            </div>
          </div>
          {crash.smsSent && <p className="mt-2 text-xs font-semibold text-sos">Emergency contact notified by SMS (simulated)</p>}
        </div>
      )}

      <Section title="Patient">
        {patient ? (
          <div>
            <div className="flex items-center gap-3">
              <Avatar name={patient.fullName} photo={patient.photo} size={44} />
              <div>
                <p className="font-bold text-ink">{patient.fullName}</p>
                <p className="text-sm text-muted">
                  {patient.sex}, {ageFrom(patient.dob)} y · {patient.insurance}
                </p>
              </div>
            </div>
            <ul className="mt-2 space-y-1 text-sm">
              {patient.allergies.map((a) => (
                <li key={a.name} className="font-semibold text-sos">
                  Allergy: {a.name} ({a.severity.toLowerCase()})
                </li>
              ))}
              {patient.medicines.filter(isBloodThinner).map((m) => (
                <li key={m} className="font-semibold text-warn">{m}</li>
              ))}
              {patient.pregnant && <li className="font-semibold text-accent-strong">Pregnant {patient.pregnancyWeeks ? `(${patient.pregnancyWeeks} weeks)` : ''}</li>}
              {patient.conditions.length > 0 && <li className="text-ink">Conditions: {patient.conditions.join(', ')}</li>}
              <li className="text-ink">
                Blood type: {patient.bloodType || '—'} {patient.bloodConfirmed ? '(lab-confirmed)' : '(self-reported)'}
              </li>
            </ul>
          </div>
        ) : (
          <p className="text-sm text-muted">Unknown person – no profile linked.</p>
        )}
        {reporter && reporter.id !== patient?.id && (
          <p className="mt-2 rounded-lg bg-bg px-2 py-1.5 text-xs text-muted">
            Reported by bystander: <span className="font-semibold">{reporter.fullName}</span> · {reporter.phone}
          </p>
        )}
      </Section>

      <Section title="Triage answers">
        <TriageChips incident={incident} />
      </Section>

      <ContactsSection incident={incident} />

      {incident.status === 'closed' ? (
        <Section title="Status">
          <p className="text-sm font-semibold text-ok">Closed{incident.ambulanceId ? ` · handled by ${incident.ambulanceId}` : ''}</p>
        </Section>
      ) : amb ? (
        <Section title="Assigned ambulance">
          <div className="flex items-center justify-between">
            <p className="code text-lg font-semibold text-ink">{amb.id}</p>
            <StatusBadge status={amb.status} />
          </div>
          <p className="text-sm text-muted">
            {amb.plate} · crew {amb.crew.join(', ')}
          </p>
          {(amb.status === 'dispatched' || amb.status === 'transporting') && amb.route.length > 0 && (
            <p className="mt-1 text-sm font-semibold text-accent-strong">
              ETA {amb.status === 'transporting' ? 'to hospital' : 'to patient'}: {formatEta(etaSec(amb, s))}
            </p>
          )}
          {hospital && <p className="mt-1 text-sm text-muted">Destination: {hospital.name}</p>}
          <p className="mt-2 flex items-center gap-1 text-xs text-muted"><Lock className="h-3 w-3" aria-hidden />Locked to this request – it cannot be assigned elsewhere.</p>
        </Section>
      ) : (
        <AssignBox incident={incident} />
      )}
    </div>
  );
}
