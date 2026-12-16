/* =====================================================================
   Crash-detection rule of the in-vehicle device.
   A crash is detected ONLY if all three are true:
     1. speed before impact was above 20 km/h
     2. the impact is strong (4 g or more)
     3. the vehicle's speed drops to zero afterwards
   A low-speed jolt (e.g. pothole at 10 km/h) does not trigger.
   ===================================================================== */
import { getState, setState } from '../../store/store';
import type { CrashDevice, ImpactCheck } from '../../store/types';
import { createIncident } from '../../store/actions';

export const MIN_SPEED_KMH = 20;
export const STRONG_IMPACT_G = 4;

export function evaluateImpact(speedBefore: number, impactG: number, stopsAfter: boolean): ImpactCheck {
  const speedOk = speedBefore > MIN_SPEED_KMH;
  const impactOk = impactG >= STRONG_IMPACT_G;
  return { speedOk, impactOk, stopped: stopsAfter, triggered: speedOk && impactOk && stopsAfter };
}

export function updateDevice(patch: Partial<CrashDevice>) {
  setState((s) => ({ ...s, crash: { ...s.crash, ...patch } }));
}

/** "Simulate impact" button. countdownSec can be shortened for the demo. */
export function simulateImpact(countdownSec = 30) {
  const { crash } = getState();
  const check = evaluateImpact(crash.speedKmh, crash.impactG, crash.stopsAfter);
  updateDevice({
    lastCheck: check,
    lastImpactSpeed: crash.speedKmh,
    speedKmh: crash.stopsAfter ? 0 : Math.max(5, crash.speedKmh - 10),
    phase: check.triggered ? 'countdown' : 'no_trigger',
    countdownTotal: countdownSec,
    countdownEnds: check.triggered ? Date.now() + countdownSec * 1000 : undefined,
    incidentId: undefined,
    sentAt: undefined,
  });
}

export const cancelAlarm = () => updateDevice({ phase: 'cancelled', countdownEnds: undefined });

/** Countdown ran out, or the rider pressed "I need help now". */
export function sendCrashAlert() {
  const { crash } = getState();
  if (crash.phase !== 'countdown') return;
  const incidentId = createIncident({
    source: 'crash_device',
    location: crash.location,
    patientId: crash.patientId,
    forSomeoneElse: false,
    crash: {
      vehicle: crash.vehicle,
      impactG: crash.impactG,
      speedKmh: crash.lastImpactSpeed ?? 0,
      smsSent: true, // simulated SMS to the emergency contact
    },
  });
  updateDevice({ phase: 'sent', incidentId, countdownEnds: undefined, sentAt: Date.now() });
}

/** Called by the simulation clock every second. */
export function checkCrashCountdown(now: number) {
  const { crash } = getState();
  if (crash.phase === 'countdown' && crash.countdownEnds && now >= crash.countdownEnds) sendCrashAlert();
}

export function resetDevice() {
  updateDevice({
    phase: 'idle',
    speedKmh: 45,
    lastCheck: undefined,
    countdownEnds: undefined,
    incidentId: undefined,
    sentAt: undefined,
  });
}
