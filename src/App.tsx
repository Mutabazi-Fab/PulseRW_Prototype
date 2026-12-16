/* =====================================================================
   PulseRW prototype – one web app, five views.
   All views stay mounted (only hidden), so alarms, timers and maps keep
   running while you switch between them with the top menu.
   ===================================================================== */
import type { ReactNode } from 'react';
import { useSim } from './store/store';
import TopBar from './shell/TopBar';
import DemoCaption from './shell/DemoCaption';
import { PhoneFrame, TabletFrame } from './shell/DeviceFrames';
import PatientApp from './features/patient/PatientApp';
import DispatchDashboard from './features/dispatch/DispatchDashboard';
import CrewApp from './features/crew/CrewApp';
import CrashSimulator from './features/crash/CrashSimulator';
import ContactApp from './features/contact/ContactApp';

export default function App() {
  const { view } = useSim();
  return (
    <div className="flex h-full flex-col">
      <TopBar />
      <main className="relative min-h-0 flex-1">
        <Slot show={view === 'patient'}>
          <PhoneFrame>
            <PatientApp />
          </PhoneFrame>
        </Slot>
        <Slot show={view === 'dispatch'}>
          <DispatchDashboard />
        </Slot>
        <Slot show={view === 'crew'}>
          <TabletFrame>
            <CrewApp />
          </TabletFrame>
        </Slot>
        <Slot show={view === 'contact'}>
          <PhoneFrame caption="Contact app · family member's phone">
            <ContactApp />
          </PhoneFrame>
        </Slot>
        <Slot show={view === 'crash'}>
          <CrashSimulator />
        </Slot>
        <DemoCaption />
      </main>
    </div>
  );
}

function Slot({ show, children }: { show: boolean; children: ReactNode }) {
  return <div className={show ? 'absolute inset-0' : 'hidden'}>{children}</div>;
}
