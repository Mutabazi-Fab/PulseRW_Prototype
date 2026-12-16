/* =====================================================================
   Sounds made with the Web Audio API (no audio files needed).
   Browsers only allow sound after the user has clicked something once.
   ===================================================================== */

let ctx: AudioContext | null = null;

function audio(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

interface ToneOptions {
  type?: OscillatorType;
  volume?: number;
  delayMs?: number;
}

export function tone(freq: number, ms: number, { type = 'sine', volume = 0.15, delayMs = 0 }: ToneOptions = {}) {
  try {
    const ac = audio();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const start = ac.currentTime + delayMs / 1000;
    const end = start + ms / 1000;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(end + 0.02);
  } catch {
    // Audio not available (e.g. blocked by the browser) – ignore.
  }
}

/** Short click for the CPR rhythm. */
export const playBeat = () => tone(1050, 60, { type: 'square', volume: 0.08 });

/** Harsh buzzer for the crash-device countdown. */
export const playBuzzer = () => {
  tone(520, 300, { type: 'sawtooth', volume: 0.1 });
  tone(390, 300, { type: 'sawtooth', volume: 0.08, delayMs: 320 });
};

/** Three rising notes: new job on the crew tablet. */
export function playJobAlert() {
  tone(660, 180);
  tone(880, 180, { delayMs: 200 });
  tone(1100, 280, { delayMs: 400 });
}

/** Soft confirmation (request sent, ambulance assigned…). */
export const playChime = () => {
  tone(880, 120, { volume: 0.08 });
  tone(1320, 200, { volume: 0.08, delayMs: 130 });
};

/** Urgent two-tone ring: emergency alert on a family member's phone. */
export function playContactAlert() {
  tone(988, 220, { type: 'triangle', volume: 0.12 });
  tone(784, 220, { type: 'triangle', volume: 0.12, delayMs: 260 });
  tone(988, 220, { type: 'triangle', volume: 0.12, delayMs: 520 });
}
