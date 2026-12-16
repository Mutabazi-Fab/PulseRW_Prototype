/* =====================================================================
   CREW APP (tablet in the ambulance)
   Login → waiting screen → job screen. Rings when a job is assigned.
   ===================================================================== */
import { useEffect } from 'react';
import { Ambulance } from 'lucide-react';
import { useSim } from '../../store/store';
import { findAmb, findIncident, findPatient } from '../../store/selectors';
import { ackJob, crewLogout } from '../../store/actions';
import { playJobAlert } from '../../lib/sound';
import { crewSummary } from '../../lib/summary';
import { StatusBadge } from '../../components/Badges';
import CrewLogin from './CrewLogin';
import JobScreen from './JobScreen';
import IdleScreen from './IdleScreen';

const MAX_RINGS = 5;

export default function CrewApp() {
  const s = useSim();
  const amb = findAmb(s, s.crewApp.ambulanceId);
  const job = findIncident(s, amb?.incidentId);
  const newJob = job && s.crewApp.ackedIncidentId !== job.id ? job : undefined;
  const newJobId = newJob?.id;

  // Ring until the crew accepts (max a few times)
  useEffect(() => {
    if (!newJobId) return;
    let rings = 0;
    playJobAlert();
    const id = setInterval(() => {
      rings += 1;
      if (rings >= MAX_RINGS) clearInterval(id);
      else playJobAlert();
    }, 2500);
    return () => clearInterval(id);
  }, [newJobId]);

  if (!amb) return <CrewLogin />;

  return (
    <div className="relative flex h-full flex-col bg-bg">
      <header className="flex shrink-0 items-center gap-3 border-b border-line bg-panel px-5 py-2.5 text-ink">
        <Ambulance className="h-6 w-6 text-accent-strong" aria-hidden />
        <div>
          <p className="code text-lg font-semibold leading-tight">{amb.id}</p>
          <p className="text-xs text-muted">
            {amb.plate} · {amb.crew.join(' & ')}
          </p>
        </div>
        <div className="ml-3">
          <StatusBadge status={amb.status} />
        </div>
        <button onClick={crewLogout} className="ml-auto rounded-lg px-3 py-1.5 text-sm font-semibold text-accent hover:bg-hover">
          Log out
        </button>
      </header>

      <div className="relative min-h-0 flex-1">{job ? <JobScreen amb={amb} incident={job} /> : <IdleScreen amb={amb} />}</div>

      {newJob && (
        <div className="absolute inset-0 z-[2000] grid place-items-center bg-ink/70 p-8">
          <div className="slide-up w-full max-w-lg rounded-xl bg-panel p-6 text-center shadow-2xl">
            <p className="blink text-sm font-semibold text-sos">New job</p>
            <p className="mt-2 text-3xl font-bold text-ink">Request <span className="code">#{newJob.number}</span></p>
            <p className="text-muted">{newJob.area}</p>
            <p className="mt-4 rounded-lg bg-accent-soft p-4 text-left text-lg font-semibold text-accent-strong">
              {crewSummary(newJob, findPatient(s, newJob.patientId), s.now)}
            </p>
            <button onClick={() => ackJob(newJob.id)} className="mt-5 h-16 w-full rounded-lg bg-accent-fill text-xl font-bold text-on-accent shadow-sm">
              Accept & start route
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
