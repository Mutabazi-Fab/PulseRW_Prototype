/* =====================================================================
   CRASH DEVICE SIMULATOR
   Left: the device (screen + alarm). Right: controls and the detection rule.
   ===================================================================== */
import type { ReactNode } from 'react';
import { Car, Check as CheckIcon, Motorbike, Siren, X } from 'lucide-react';
import { useSim } from '../../store/store';
import { findPatient } from '../../store/selectors';
import { setView, selectIncident } from '../../store/actions';
import type { Vehicle } from '../../store/types';
import { areaName, formatTime } from '../../lib/geo';
import PrototypeLabel from '../../components/PrototypeLabel';
import BaseMap from '../../map/BaseMap';
import { PersonMarker } from '../../map/Markers';
import CountdownAlarm from './CountdownAlarm';
import { evaluateImpact, MIN_SPEED_KMH, resetDevice, simulateImpact, STRONG_IMPACT_G, updateDevice } from './crashLogic';

function Check({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${ok ? 'bg-ok-soft text-ok' : 'bg-hover text-muted'}`}>
      <span className={`grid h-5 w-5 place-items-center rounded-full text-xs text-white ${ok ? 'bg-ok' : 'bg-muted'}`}>{ok ? <CheckIcon className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}</span>
      {children}
    </li>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg bg-panel p-4 shadow-sm ring-1 ring-line">
      <p className="mb-3 text-xs font-semibold text-muted">{title}</p>
      {children}
    </div>
  );
}

const impactLabel = (g: number) => (g < 2 ? 'light jolt' : g < STRONG_IMPACT_G ? 'moderate' : 'strong');

export default function CrashSimulator() {
  const s = useSim();
  const d = s.crash;
  const patient = findPatient(s, d.patientId);
  const busy = d.phase === 'countdown';
  const preview = evaluateImpact(d.speedKmh, d.impactG, d.stopsAfter);
  const check = d.lastCheck ?? preview;
  const contact = patient?.contacts[0];

  return (
    <div className="h-full overflow-y-auto bg-hover p-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <div>
          <p className="text-2xl font-semibold text-ink">Crash device simulator</p>
          <p className="text-sm text-muted">A small sensor fitted in a car or motorbike, linked to a patient profile.</p>
        </div>
        <PrototypeLabel />
      </div>

      <div className="mx-auto mt-5 grid max-w-6xl grid-cols-[400px_1fr] gap-6">
        {/* The device */}
        <div className="relative flex flex-col rounded-[28px] bg-slate-900 p-5 text-white shadow-2xl ring-1 ring-slate-700">
          <div className="flex items-center justify-between">
            <p className="font-mono text-sm tracking-widest text-slate-400">PULSE-RW · CD-01</p>
            <span className={`h-3 w-3 rounded-full ${busy ? 'blink bg-red-500' : d.phase === 'sent' ? 'bg-amber-400' : 'bg-green-500'}`} />
          </div>
          <div className="mt-4 rounded-lg bg-slate-800 p-4 font-mono">
            <p className="text-xs text-slate-400">SPEED</p>
            <p className="text-5xl font-bold">
              {d.speedKmh}
              <span className="text-lg text-slate-400"> km/h</span>
            </p>
            <p className="mt-2 text-xs text-slate-400">
              {d.vehicle === 'motorbike' ? 'Motorbike' : 'Car'} · linked to {patient?.fullName ?? '—'}
            </p>
            <p className="text-xs text-slate-400">GPS: {areaName(d.location)}</p>
          </div>
          <div className="mt-4 h-40 overflow-hidden rounded-lg">
            <BaseMap center={d.location} zoom={15} interactive={false}>
              <PersonMarker pos={d.location} big={d.phase === 'sent'} />
            </BaseMap>
          </div>

          {/* Result */}
          <div className="mt-4 min-h-24 rounded-lg bg-slate-800 p-4 text-sm">
            {d.phase === 'idle' && <p className="text-slate-300">Device armed. Waiting for an impact…</p>}
            {d.phase === 'no_trigger' && (
              <p className="text-slate-200">
                <span className="font-bold text-green-400">No crash detected.</span> The rule was not met (e.g. low-speed jolt) – no alarm.
              </p>
            )}
            {d.phase === 'cancelled' && <p className="text-slate-200"><span className="font-bold text-green-400">Alarm cancelled</span> by the rider. No alert sent.</p>}
            {d.phase === 'sent' && (
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 font-bold text-amber-300"><Siren className="h-4 w-4" aria-hidden />Crash alert sent to dispatch{d.sentAt ? ` at ${formatTime(d.sentAt)}` : ''}</p>
                <p className="text-slate-300">Emergency contact notified by SMS (simulated){contact ? `: ${contact.name} (${contact.relationship}) ${contact.phone}` : ''}</p>
                <p className="rounded-lg bg-slate-900 p-2 text-xs italic text-slate-400">
                  “PulseRW: a possible crash was detected for {patient?.fullName ?? 'your contact'} {areaName(d.location)}. An ambulance request has been sent.”
                </p>
                <button
                  onClick={() => {
                    if (d.incidentId) selectIncident(d.incidentId);
                    setView('dispatch');
                  }}
                  className="mt-1 text-sm font-bold text-blue-300 underline"
                >
                  Open in dispatch
                </button>
              </div>
            )}
          </div>

          {busy && <CountdownAlarm device={d} now={s.now} />}
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <Panel title="Device setup">
            <div className="grid grid-cols-2 gap-4">
              <label className="text-sm font-semibold text-ink">
                Linked patient profile
                <select
                  value={d.patientId}
                  onChange={(e) => updateDevice({ patientId: e.target.value })}
                  className="mt-1 h-11 w-full rounded-xl border-2 border-line bg-panel px-3"
                >
                  {s.patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName}
                    </option>
                  ))}
                </select>
              </label>
              <div className="text-sm font-semibold text-ink">
                Vehicle type
                <div className="mt-1 grid grid-cols-2 gap-2">
                  {(['motorbike', 'car'] as Vehicle[]).map((v) => (
                    <button
                      key={v}
                      onClick={() => updateDevice({ vehicle: v })}
                      className={`flex h-11 items-center justify-center gap-2 rounded-xl font-bold ${d.vehicle === v ? 'bg-accent-fill text-on-accent' : 'bg-hover text-ink'}`}
                    >
                      {v === 'motorbike' ? <Motorbike className="h-4 w-4" aria-hidden /> : <Car className="h-4 w-4" aria-hidden />}
                      {v === 'motorbike' ? 'Motorbike' : 'Car'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="Simulate driving and impact">
            <label className="block text-sm font-semibold text-ink">
              Current speed: <span className="text-lg font-bold text-ink">{d.speedKmh} km/h</span>
              <input type="range" min={0} max={120} value={d.speedKmh} disabled={busy} onChange={(e) => updateDevice({ speedKmh: Number(e.target.value) })} className="mt-1 w-full accent-accent" />
            </label>
            <label className="mt-3 block text-sm font-semibold text-ink">
              Impact strength: <span className="text-lg font-bold text-ink">{d.impactG} g</span>{' '}
              <span className="text-muted">({impactLabel(d.impactG)})</span>
              <input type="range" min={0} max={10} step={0.5} value={d.impactG} disabled={busy} onChange={(e) => updateDevice({ impactG: Number(e.target.value) })} className="mt-1 w-full accent-accent" />
            </label>
            <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-ink">
              After the impact the vehicle:
              {[true, false].map((stops) => (
                <button
                  key={String(stops)}
                  onClick={() => updateDevice({ stopsAfter: stops })}
                  className={`rounded-lg px-3 py-1.5 ${d.stopsAfter === stops ? 'bg-accent-fill text-on-accent' : 'bg-hover text-ink'}`}
                >
                  {stops ? 'stops (0 km/h)' : 'keeps moving'}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                disabled={busy}
                onClick={() => simulateImpact(30)}
                className="h-14 flex-1 rounded-lg bg-ink text-lg font-bold text-white shadow-sm hover:bg-ink/85 disabled:opacity-40"
              >
                Simulate impact
              </button>
              <button onClick={resetDevice} className="h-14 rounded-lg border-2 border-line px-4 font-bold text-muted">
                Reset device
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="py-1 font-semibold text-muted">Presets:</span>
              <button onClick={() => updateDevice({ speedKmh: 12, impactG: 2, stopsAfter: false, phase: 'idle', lastCheck: undefined })} className="rounded-full bg-hover px-3 py-1 font-semibold text-ink">
                Low-speed jolt (12 km/h, 2 g)
              </button>
              <button onClick={() => updateDevice({ speedKmh: 45, impactG: 7, stopsAfter: true, phase: 'idle', lastCheck: undefined })} className="rounded-full bg-hover px-3 py-1 font-semibold text-ink">
                Serious crash (45 km/h, 7 g)
              </button>
            </div>
          </Panel>

          <Panel title={d.lastCheck ? 'Detection rule – last impact' : 'Detection rule – preview'}>
            <ul className="space-y-1.5">
              <Check ok={check.speedOk}>Speed before impact above {MIN_SPEED_KMH} km/h</Check>
              <Check ok={check.impactOk}>Strong impact ({STRONG_IMPACT_G} g or more)</Check>
              <Check ok={check.stopped}>Speed drops to zero after the impact</Check>
            </ul>
            <p className={`mt-3 rounded-lg px-3 py-2 text-sm font-bold ${check.triggered ? 'bg-sos-soft text-sos' : 'bg-bg text-muted'}`}>
              {check.triggered ? 'Crash detected: the 30-second alarm starts.' : 'Not a crash: nothing happens.'}
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
