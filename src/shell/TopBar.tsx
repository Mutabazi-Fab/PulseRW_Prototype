/* Top menu: switch views, simulation speed, reset and "Run demo". */
import { useSim, resetState } from '../store/store';
import { setTimeScale, setView } from '../store/actions';
import type { ViewId } from '../store/types';
import { Ambulance, Gauge, HeartHandshake, Monitor, Play, RotateCcw, Smartphone, Square, type LucideIcon } from 'lucide-react';
import Logo from '../components/Logo';
import PrototypeLabel from '../components/PrototypeLabel';
import { runDemo, stopDemo } from '../features/demo/runDemo';

const VIEWS: { id: ViewId; label: string; icon: LucideIcon }[] = [
  { id: 'patient', label: 'Patient app', icon: Smartphone },
  { id: 'dispatch', label: 'Dispatch', icon: Monitor },
  { id: 'crew', label: 'Crew app', icon: Ambulance },
  { id: 'contact', label: 'Contact app', icon: HeartHandshake },
  { id: 'crash', label: 'Crash device', icon: Gauge },
];

const SPEEDS = [1, 5, 10, 20];

export default function TopBar() {
  const s = useSim();
  const pending = s.incidents.filter((i) => i.status === 'pending').length;
  const unseen = s.contactAlerts.filter((a) => a.status === 'notified').length;

  return (
    <header className="z-[1100] flex h-14 shrink-0 items-center gap-4 border-b border-line bg-panel px-4 shadow-sm">
      <Logo />

      <nav className="flex gap-1 rounded-xl bg-hover p-1">
        {VIEWS.map((v) => {
          const active = s.view === v.id;
          return (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                active ? 'bg-panel text-accent-strong shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              <v.icon className="h-4 w-4" aria-hidden />
              {v.label}
              {v.id === 'contact' && unseen > 0 && (
                <span className="rounded-full bg-sos px-1.5 text-xs font-bold text-white">{unseen}</span>
              )}
              {v.id === 'dispatch' && pending > 0 && (
                <span className="rounded-full bg-sos px-1.5 text-xs font-bold text-white">{pending}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="ml-auto flex items-center gap-3">
        <PrototypeLabel />
        <label className="flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-muted">
          <span className="hidden 2xl:inline">Sim speed</span>
          <select
            aria-label="Simulation speed"
            title="Simulation speed"
            value={s.timeScale}
            onChange={(e) => setTimeScale(Number(e.target.value))}
            className="rounded-md border border-line bg-panel px-1.5 py-1 text-sm text-ink"
          >
            {SPEEDS.map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() => {
            stopDemo();
            resetState();
          }}
          className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink hover:bg-hover"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          Reset
        </button>
        {s.demo.running ? (
          <button
            onClick={stopDemo}
            className="flex items-center gap-1.5 rounded-lg bg-ink px-4 py-1.5 text-sm font-semibold text-white hover:bg-ink/85"
          >
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden />
            Stop demo
          </button>
        ) : (
          <button
            onClick={() => void runDemo()}
            className="flex items-center gap-1.5 rounded-lg bg-accent-fill px-4 py-1.5 text-sm font-semibold text-on-accent hover:bg-accent-fill-hover"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
            Run demo
          </button>
        )}
      </div>
    </header>
  );
}
