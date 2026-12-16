/* =====================================================================
   After SOS: quick triage questions → then tracking.
   When triage finishes, the matching first aid guide opens by itself.
   While a guide is open, a strip at the top keeps showing the ETA.
   ===================================================================== */
import { useEffect, useRef, useState } from 'react';
import { Ambulance, ChevronRight } from 'lucide-react';
import { useSim } from '../../../store/store';
import { etaSec, findAmb, findIncident } from '../../../store/selectors';
import { setPatientGuide } from '../../../store/actions';
import { guideFor, nextQuestion } from '../../../lib/triage';
import { formatClock } from '../../../lib/geo';
import { useT } from '../../../lib/i18n';
import GuidePlayer from '../../firstaid/GuidePlayer';
import TriageScreen from './TriageScreen';
import TrackingScreen from './TrackingScreen';

function EtaStrip({ incidentId }: { incidentId: string }) {
  const s = useSim();
  const t = useT();
  const incident = findIncident(s, incidentId);
  const amb = findAmb(s, incident?.ambulanceId);
  const arrived = incident && ['on_scene', 'transporting', 'at_hospital', 'closed'].includes(incident.status);
  return (
    <button
      onClick={() => setPatientGuide(null)}
      className="flex w-full items-center justify-between bg-accent-fill px-4 py-2 text-left text-sm font-semibold text-on-accent"
    >
      <span className="flex items-center gap-2">
        <Ambulance className="h-4 w-4" aria-hidden />
        {arrived ? t('stepArrived') : amb ? `${amb.id} · ${t('eta')} ${formatClock(etaSec(amb, s))}` : t('findingAmbulance')}
      </span>
      <span className="flex items-center text-on-accent/80">Map<ChevronRight className="h-4 w-4" aria-hidden /></span>
    </button>
  );
}

export default function EmergencyFlow({ incidentId }: { incidentId: string }) {
  const s = useSim();
  const incident = findIncident(s, incidentId);
  const guide = s.patientApp.guide;
  const [skipped, setSkipped] = useState(false);

  const triageDone = incident ? nextQuestion(incident.triage) === null : true;
  const wasDone = useRef(triageDone);
  const triage = incident?.triage;

  // Open the matching guide the moment the last question is answered.
  useEffect(() => {
    if (triageDone && !wasDone.current && triage) setPatientGuide(guideFor(triage));
    wasDone.current = triageDone;
  }, [triageDone, triage]);

  if (!incident) return null;

  return (
    <div className="relative h-full">
      {!triageDone && !skipped ? (
        <TriageScreen incident={incident} onSkip={() => setSkipped(true)} />
      ) : (
        <TrackingScreen incident={incident} onOpenGuide={() => setPatientGuide(guideFor(incident.triage))} />
      )}
      {guide && (
        <GuidePlayer key={guide} guideId={guide} onClose={() => setPatientGuide(null)} banner={<EtaStrip incidentId={incidentId} />} />
      )}
    </div>
  );
}
