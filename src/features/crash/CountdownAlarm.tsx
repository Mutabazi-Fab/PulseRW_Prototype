/* 30-second alarm with buzzer: "I'm OK, cancel" or "I need help now". */
import { useEffect } from 'react';
import type { CrashDevice } from '../../store/types';
import { playBuzzer } from '../../lib/sound';
import { cancelAlarm, sendCrashAlert } from './crashLogic';

export default function CountdownAlarm({ device, now }: { device: CrashDevice; now: number }) {
  const left = Math.max(0, Math.ceil(((device.countdownEnds ?? now) - now) / 1000));
  const fraction = left / device.countdownTotal;

  // Buzz every second while counting down
  useEffect(() => {
    playBuzzer();
    const id = setInterval(playBuzzer, 1000);
    return () => clearInterval(id);
  }, []);

  const R = 70;
  const circumference = 2 * Math.PI * R;

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 rounded-[28px] bg-sos-strong/95 p-6 text-white">
      <p className="blink text-sm font-semibold">Crash detected</p>
      <div className="relative h-44 w-44">
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
          <circle cx="80" cy="80" r={R} fill="none" stroke="rgb(255 255 255 / 0.2)" strokeWidth="12" />
          <circle
            cx="80"
            cy="80"
            r={R}
            fill="none"
            stroke="white"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - fraction)}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-6xl font-bold">{left}</span>
      </div>
      <p className="max-w-xs text-center text-sm text-white/80">Alert will be sent to dispatch automatically if nobody cancels.</p>
      <div className="grid w-full max-w-sm gap-3">
        <button onClick={cancelAlarm} className="h-16 rounded-lg bg-ok text-xl font-bold text-white shadow-sm hover:bg-ok/90">
          I'm OK, cancel
        </button>
        <button onClick={sendCrashAlert} className="h-16 rounded-lg border-4 border-white bg-panel text-xl font-bold text-sos shadow-sm">
          I need help now
        </button>
      </div>
    </div>
  );
}
