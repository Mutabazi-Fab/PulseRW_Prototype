/* =====================================================================
   DISPATCH DASHBOARD (desktop)
   [ stats bar                                                    ]
   [ request queue | map of Kigali + legend | request or fleet    ]
   ===================================================================== */
import { useSim } from '../../store/store';
import { findIncident } from '../../store/selectors';
import StatsBar from './StatsBar';
import RequestQueue from './RequestQueue';
import DispatchMap from './DispatchMap';
import IncidentPanel from './IncidentPanel';
import FleetPanel from './FleetPanel';

export default function DispatchDashboard() {
  const s = useSim();
  const selected = findIncident(s, s.dispatch.incidentId);

  return (
    // Dark "dispatch" theme (control room screen) – colours in styles/tokens.css.
    <div data-theme="dispatch" className="flex h-full flex-col bg-bg text-ink">
      <StatsBar />
      <div className="flex min-h-0 flex-1">
        <aside className="w-[330px] shrink-0 border-r border-line bg-panel">
          <RequestQueue />
        </aside>
        <section className="relative min-w-0 flex-1">
          <DispatchMap />
        </section>
        <aside className="w-[370px] shrink-0 overflow-y-auto border-l border-line bg-panel">
          {selected ? <IncidentPanel key={selected.id} incident={selected} /> : <FleetPanel />}
        </aside>
      </div>
    </div>
  );
}
