/* Animated SVG scenes, part 1: CPR, breathing, positioning, waiting. */
import type { ReactNode } from 'react';
import { C } from './palette';
import { useArt } from '../text/useArt';

export function Scene({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 200 140" className="fa-svg h-full w-full" role="img">
      <rect width="200" height="140" rx="18" fill="#e3edfb" />
      {children}
    </svg>
  );
}

/** A person lying on their back (head on the left). k = size (1 adult, 0.55 baby). */
export function Lying({ k = 1 }: { k?: number }) {
  const tx = (200 - 200 * k) / 2;
  const ty = 106 - 106 * k;
  return (
    <>
      <line x1="10" y1="108" x2="190" y2="108" stroke={C.ground} strokeWidth="3" strokeLinecap="round" />
      <g transform={`translate(${tx} ${ty}) scale(${k})`}>
        <circle cx="40" cy="94" r="13" fill={C.skin} />
        <rect x="54" y="86" width="112" height="20" rx="10" fill={C.shirt} />
      </g>
    </>
  );
}

/** Where the chest centre is for a lying person of size k. */
const chest = (k: number) => ({ x: (200 - 200 * k) / 2 + 82 * k, y: 106 - 106 * k + 86 * k });

export function SafetyScene() {
  const art = useArt();
  return (
    <Scene>
      <Lying />
      <g className="fa-tap">
        <rect x="58" y="44" width="12" height="40" rx="6" fill={C.helper} />
        <ellipse cx="64" cy="84" rx="9" ry="5" fill={C.skin} />
      </g>
      <g className="fa-pulse">
        <rect x="104" y="18" width="84" height="30" rx="12" fill={C.white} stroke={C.helper} strokeWidth="2" />
        <text x="146" y="38" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.ink}>{art.areYouOk}</text>
      </g>
    </Scene>
  );
}

export function PhoneScene() {
  return (
    <Scene>
      {[0, 1, 2].map((i) => (
        <g key={i} className="fa-wave" style={{ animationDelay: `${i * 0.3}s` }}>
          <path d={`M${62 - i * 10} ${50 - i * 6} q-10 20 0 40`} fill="none" stroke={C.helper} strokeWidth="3" strokeLinecap="round" />
          <path d={`M${138 + i * 10} ${50 - i * 6} q10 20 0 40`} fill="none" stroke={C.helper} strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <rect x="76" y="18" width="48" height="96" rx="10" fill={C.ink} />
      <rect x="81" y="28" width="38" height="70" rx="4" fill={C.white} />
      <text x="100" y="70" textAnchor="middle" fontSize="18" fontWeight="800" fill={C.blood}>912</text>
    </Scene>
  );
}

export function HandsScene() {
  const c = chest(1);
  return (
    <Scene>
      <Lying />
      <circle className="fa-pulse" cx={c.x} cy={c.y + 4} r="10" fill="none" stroke={C.blood} strokeWidth="3" />
      <ellipse cx={c.x} cy={c.y - 8} rx="14" ry="6" fill={C.skin} stroke={C.ink} strokeWidth="1" />
      <ellipse cx={c.x} cy={c.y - 15} rx="14" ry="6" fill={C.skin} stroke={C.ink} strokeWidth="1" />
      <rect x={c.x - 8} y="24" width="16" height={c.y - 44} rx="7" fill={C.helper} />
    </Scene>
  );
}

export function CompressScene({ variant = 'adult' }: { variant?: 'adult' | 'child' | 'baby' }) {
  const art = useArt();
  const k = variant === 'adult' ? 1 : variant === 'child' ? 0.78 : 0.55;
  const c = chest(k);
  const armW = variant === 'baby' ? 5 : 16;
  return (
    <Scene>
      <Lying k={k} />
      <g className="fa-push">
        {variant === 'baby' ? (
          <>
            <rect x={c.x - 6} y="26" width={armW} height={c.y - 28} rx="2.5" fill={C.skin} />
            <rect x={c.x + 1} y="26" width={armW} height={c.y - 28} rx="2.5" fill={C.skin} />
          </>
        ) : (
          <>
            <rect x={c.x - armW / 2} y="22" width={armW} height={c.y - 34} rx="7" fill={C.helper} />
            <ellipse cx={c.x} cy={c.y - 7} rx={variant === 'child' ? 10 : 14} ry="6" fill={C.skin} />
          </>
        )}
      </g>
      <g className="fa-pulse">
        <text x="150" y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.blood}>100–120</text>
        <text x="150" y="50" textAnchor="middle" fontSize="11" fill={C.ink}>{art.perMinute}</text>
      </g>
    </Scene>
  );
}

export function BreathsScene() {
  const art = useArt();
  return (
    <Scene>
      <Lying />
      {[0, 1, 2].map((i) => (
        <circle key={i} className="fa-rise" style={{ animationDelay: `${i * 0.4}s` }} cx={36 + i * 6} cy={74 - i * 6} r={4 + i} fill="#93c5fd" />
      ))}
      <text x="140" y="40" textAnchor="middle" fontSize="12" fontWeight="700" fill={C.ink}>{art.gentleBreaths}</text>
    </Scene>
  );
}

export function AirwayScene() {
  const art = useArt();
  return (
    <Scene>
      <circle cx="96" cy="76" r="34" fill={C.skin} />
      <path d="M128 70 l12 8 l-12 4" fill={C.skin} />
      <path className="fa-pulse" d="M96 110 Q100 92 124 86" fill="none" stroke="#3473f7" strokeWidth="4" strokeDasharray="5 5" />
      <rect x="64" y="34" width="50" height="12" rx="6" fill={C.helper} transform="rotate(-10 89 40)" />
      <g className="fa-thrust">
        <path d="M150 112 q14 -16 6 -36" fill="none" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
        <path d="M150 74 l6 2 l2 -7" fill="none" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      </g>
      <text x="40" y="128" fontSize="11" fontWeight="700" fill={C.ink}>{art.tiltChin}</text>
    </Scene>
  );
}

export function RecoveryScene() {
  const art = useArt();
  return (
    <Scene>
      <line x1="10" y1="108" x2="190" y2="108" stroke={C.ground} strokeWidth="3" strokeLinecap="round" />
      <g className="fa-roll">
        <circle cx="40" cy="94" r="13" fill={C.skin} />
        <rect x="54" y="86" width="112" height="20" rx="10" fill={C.shirt} />
        <path d="M150 88 l14 -22" stroke={C.shirt} strokeWidth="10" strokeLinecap="round" />
      </g>
      <text x="100" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill={C.ink}>{art.rollSide}</text>
    </Scene>
  );
}

export function WarmScene() {
  return (
    <Scene>
      <Lying />
      <rect x="70" y="80" width="100" height="28" rx="8" fill="#fbbf24" opacity="0.85" />
      {[0, 1, 2].map((i) => (
        <path key={i} className="fa-wave" style={{ animationDelay: `${i * 0.4}s` }} d={`M${92 + i * 24} 68 q5 -8 0 -16 q-5 -8 0 -16`} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
      ))}
    </Scene>
  );
}

export function TimerScene() {
  return (
    <Scene>
      <circle cx="100" cy="72" r="44" fill={C.white} stroke={C.helper} strokeWidth="5" />
      {[0, 90, 180, 270].map((a) => (
        <rect key={a} x="98" y="32" width="4" height="8" fill={C.ink} transform={`rotate(${a} 100 72)`} />
      ))}
      <rect className="fa-spin" x="98" y="40" width="4" height="32" rx="2" fill={C.blood} />
      <circle cx="100" cy="72" r="4" fill={C.ink} />
    </Scene>
  );
}

export function CushionScene() {
  const art = useArt();
  return (
    <Scene>
      <Lying />
      <ellipse cx="38" cy="104" rx="24" ry="7" fill="#c4b5fd" />
      <g className="fa-slide">
        <rect x="150" y="40" width="14" height="14" rx="3" fill="#94a3b8" />
        <path d="M144 47 h-16" stroke={C.ink} strokeWidth="3" strokeLinecap="round" transform="rotate(180 136 47)" />
      </g>
      <text x="100" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill={C.ink}>{art.softHead}</text>
    </Scene>
  );
}
