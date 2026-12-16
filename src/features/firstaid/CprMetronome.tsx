/* CPR rhythm: a flashing dot + click sound at 100–120 beats per minute. */
import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { playBeat } from '../../lib/sound';
import { useFirstAidText } from './text';

export default function CprMetronome() {
  const { ui } = useFirstAidText();
  const [bpm, setBpm] = useState(110);
  const [soundOn, setSoundOn] = useState(true);
  const [beat, setBeat] = useState(0);
  const soundRef = useRef(soundOn);
  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    const id = setInterval(() => {
      setBeat((b) => b + 1);
      if (soundRef.current) playBeat();
    }, 60000 / bpm);
    return () => clearInterval(id);
  }, [bpm]);

  return (
    <div className="flex items-center gap-3 rounded-lg bg-sos-soft p-3 ring-1 ring-sos/25">
      <div className="grid h-14 w-14 shrink-0 place-items-center">
        <div key={beat} className="fa-beat h-11 w-11 rounded-full bg-sos shadow-sm" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-2xl font-bold leading-none text-sos">
          {bpm}
          <span className="text-sm font-semibold"> {ui.perMin}</span>
        </p>
        <p className="text-xs font-medium text-muted">{ui.pushOnBeat}</p>
        <input
          type="range"
          min={100}
          max={120}
          value={bpm}
          onChange={(e) => setBpm(Number(e.target.value))}
          className="mt-1 w-full accent-sos"
          aria-label={ui.bpm}
        />
      </div>
      <button
        onClick={() => setSoundOn(!soundOn)}
        className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-panel text-xl ring-1 ring-sos/25"
        aria-label={soundOn ? ui.mute : ui.unmute}
      >
        {soundOn ? <Volume2 className="h-5 w-5 text-sos" /> : <VolumeX className="h-5 w-5 text-muted" />}
      </button>
    </div>
  );
}
