/* =====================================================================
   Phone (390 × 844) and tablet frames. They scale down automatically
   so the whole device fits on a laptop screen while presenting.
   ===================================================================== */
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { BatteryFull, Signal, Wifi } from 'lucide-react';
import { useSim } from '../store/store';

function useFitScale(ref: RefObject<HTMLDivElement | null>, w: number, h: number) {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) setScale(Math.min(1, (width - 32) / w, (height - 48) / h));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, w, h]);
  return scale;
}

function ScaledDevice({ w, h, caption, children }: { w: number; h: number; caption: string; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const scale = useFitScale(outer, w, h);
  return (
    <div
      ref={outer}
      className="flex h-full w-full flex-col items-center justify-center bg-hover"
    >
      <div style={{ width: w * scale, height: h * scale }}>
        <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: 'top left' }}>{children}</div>
      </div>
      <p className="mt-2 text-xs font-medium text-muted">{caption}</p>
    </div>
  );
}

/** Thin amber strip shown inside each device screen. */
function SimStrip() {
  return (
    <div className="shrink-0 bg-warn-soft py-0.5 text-center text-[10px] font-semibold text-warn">
      Prototype - simulated data
    </div>
  );
}

export function PhoneFrame({ children, caption = 'Patient app · phone screen 390 × 844' }: { children: ReactNode; caption?: string }) {
  const now = useSim().now;
  const clock = new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <ScaledDevice w={414} h={868} caption={caption}>
      <div className="h-full w-full rounded-[54px] bg-slate-900 p-3 shadow-2xl ring-1 ring-slate-700">
        <div className="relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[42px] bg-panel">
          <div className="relative flex h-11 shrink-0 items-center justify-between px-8 text-[13px] font-semibold text-ink">
            <span>{clock}</span>
            <span className="absolute left-1/2 top-2 h-7 w-28 -translate-x-1/2 rounded-full bg-slate-900" />
            <span className="flex items-center gap-1">
              <Signal className="h-3.5 w-3.5" aria-hidden />
              <Wifi className="h-3.5 w-3.5" aria-hidden />
              <BatteryFull className="h-4 w-4" aria-hidden />
            </span>
          </div>
          <SimStrip />
          <div className="relative min-h-0 flex-1">{children}</div>
        </div>
      </div>
    </ScaledDevice>
  );
}

export function TabletFrame({ children }: { children: ReactNode }) {
  return (
    <ScaledDevice w={1080} h={740} caption="Crew app · tablet in the ambulance">
      <div className="h-full w-full rounded-[36px] bg-slate-800 p-5 shadow-2xl ring-1 ring-slate-600">
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-lg bg-panel">
          <SimStrip />
          <div className="relative min-h-0 flex-1">{children}</div>
        </div>
      </div>
    </ScaledDevice>
  );
}
