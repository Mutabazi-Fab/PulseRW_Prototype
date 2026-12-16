/* Animated SVG scenes, part 2: bleeding, choking, road, burns, "don't". */
import type { ReactNode } from 'react';
import { Scene } from './scenesBody';
import { C } from './palette';
import { useArt } from '../text/useArt';

function Limb() {
  return <rect x="24" y="80" width="152" height="28" rx="14" fill={C.skin} />;
}

/** Caption for the narrow space left of the person: wraps onto 2 lines if long. */
function SideCaption({ text }: { text: string }) {
  const words = text.split(' ');
  if (text.length <= 12 || words.length < 2) return <SideText>{text}</SideText>;
  // Split at the space that makes the two lines most even.
  let best = 1;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ').length;
    const b = words.slice(i).join(' ').length;
    const bestA = words.slice(0, best).join(' ').length;
    const bestB = words.slice(best).join(' ').length;
    if (Math.max(a, b) < Math.max(bestA, bestB)) best = i;
  }
  return (
    <SideText>
      <tspan x="44">{words.slice(0, best).join(' ')}</tspan>
      <tspan x="44" dy="14">{words.slice(best).join(' ')}</tspan>
    </SideText>
  );
}

const SideText = ({ children }: { children: ReactNode }) => (
  <text x="44" y="30" textAnchor="middle" fontSize="12" fontWeight="800" fill={C.ink}>
    {children}
  </text>
);

function Standing({ lean = 0 }: { lean?: number }) {
  return (
    <g transform={`rotate(${lean} 100 120)`}>
      <circle cx="100" cy="32" r="13" fill={C.skin} />
      <rect x="86" y="48" width="28" height="52" rx="11" fill={C.shirt} />
      <rect x="89" y="98" width="9" height="32" rx="4" fill="#475569" />
      <rect x="102" y="98" width="9" height="32" rx="4" fill="#475569" />
    </g>
  );
}

export function PressScene() {
  const art = useArt();
  return (
    <Scene>
      <Limb />
      <ellipse cx="100" cy="94" rx="14" ry="7" fill={C.blood} />
      {[0, 1, 2].map((i) => (
        <circle key={i} className={`fa-drop fa-d${i + 1}`} cx={92 + i * 8} cy="110" r="3" fill={C.blood} />
      ))}
      <g className="fa-push-slow">
        <rect x="90" y="20" width="20" height="56" rx="8" fill={C.helper} />
        <ellipse cx="100" cy="80" rx="18" ry="7" fill={C.skin} stroke={C.ink} strokeWidth="1" />
      </g>
      <text x="150" y="40" textAnchor="middle" fontSize="12" fontWeight="800" fill={C.ink}>{art.pressFirmly}</text>
    </Scene>
  );
}

export function ClothScene() {
  const art = useArt();
  return (
    <Scene>
      <Limb />
      <ellipse cx="100" cy="94" rx="14" ry="7" fill={C.blood} />
      <rect x="76" y="82" width="48" height="14" rx="3" fill={C.white} stroke="#94a3b8" />
      <g className="fa-slide">
        <rect x="72" y="70" width="56" height="14" rx="3" fill="#e0f2fe" stroke="#94a3b8" />
      </g>
      <text x="100" y="40" textAnchor="middle" fontSize="12" fontWeight="800" fill={C.ink}>{art.addCloth}</text>
    </Scene>
  );
}

export function CoughScene() {
  const art = useArt();
  return (
    <Scene>
      <Standing />
      {[0, 1].map((i) => (
        <text key={i} className="fa-rise" style={{ animationDelay: `${i * 0.8}s` }} x={124 + i * 14} y={30 + i * 6} fontSize="13" fontWeight="800" fill={C.helper}>
          {art.cough}
        </text>
      ))}
    </Scene>
  );
}

export function BackblowScene() {
  const art = useArt();
  return (
    <Scene>
      <Standing lean={18} />
      <g className="fa-tap">
        <rect x="126" y="36" width="12" height="36" rx="6" fill={C.helper} />
        <ellipse cx="128" cy="72" rx="9" ry="5" fill={C.skin} />
      </g>
      <SideCaption text={art.backBlows} />
    </Scene>
  );
}

export function ThrustScene() {
  const art = useArt();
  return (
    <Scene>
      <Standing />
      <g className="fa-thrust">
        <circle cx="122" cy="82" r="9" fill={C.skin} stroke={C.ink} strokeWidth="1" />
        <path d="M150 96 L132 78 M132 78 l2 9 M132 78 l9 2" stroke={C.blood} strokeWidth="3" strokeLinecap="round" />
      </g>
      <SideCaption text={art.inAndUp} />
    </Scene>
  );
}

export function HazardScene() {
  return (
    <Scene>
      <g className="fa-blink">
        <path d="M100 14 L142 86 H58 Z" fill="#facc15" stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
        <text x="100" y="76" textAnchor="middle" fontSize="34" fontWeight="900" fill={C.ink}>!</text>
      </g>
      <rect x="40" y="100" width="120" height="22" rx="8" fill="#64748b" />
      <circle cx="64" cy="124" r="7" fill={C.ink} />
      <circle cx="136" cy="124" r="7" fill={C.ink} />
    </Scene>
  );
}

export function StillScene() {
  const art = useArt();
  return (
    <Scene>
      <circle cx="100" cy="64" r="28" fill={C.skin} />
      <rect x="90" y="90" width="20" height="26" rx="6" fill={C.skin} />
      <g className="fa-push-slow">
        <rect x="52" y="48" width="16" height="44" rx="8" fill={C.helper} />
        <rect x="132" y="48" width="16" height="44" rx="8" fill={C.helper} />
      </g>
      <text x="100" y="132" textAnchor="middle" fontSize="12" fontWeight="800" fill={C.blood}>{art.keepStill}</text>
    </Scene>
  );
}

export function HelmetScene() {
  const art = useArt();
  return (
    <Scene>
      <path d="M56 92 a44 44 0 0 1 88 0 v8 h-88z" fill="#1e293b" />
      <rect x="84" y="70" width="58" height="18" rx="6" fill="#38bdf8" />
      <g className="fa-blink">
        <path d="M150 40 q20 20 0 44" fill="none" stroke={C.blood} strokeWidth="4" strokeLinecap="round" />
        <path d="M140 30 l26 26 M166 30 l-26 26" stroke={C.blood} strokeWidth="5" strokeLinecap="round" />
      </g>
      <text x="100" y="128" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.ink}>{art.helmetOn}</text>
    </Scene>
  );
}

export function WaterScene({ label = '' }: { label?: string }) {
  return (
    <Scene>
      <path d="M60 18 h50 v14 h-12 v10 h-12 v-10 h-26z" fill="#64748b" />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} className={`fa-drop fa-d${i + 1}`} cx={90 + (i - 1) * 5} cy="52" rx="3" ry="5" fill="#38bdf8" />
      ))}
      <rect x="40" y="86" width="120" height="24" rx="12" fill={C.skin} />
      <ellipse cx="92" cy="96" rx="16" ry="6" fill="#f87171" opacity="0.7" />
      {label && (
        <g className="fa-pulse">
          <rect x="134" y="26" width="54" height="26" rx="13" fill="#0ea5e9" />
          <text x="161" y="44" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.white}>{label}</text>
        </g>
      )}
    </Scene>
  );
}

export function CoverScene() {
  const art = useArt();
  return (
    <Scene>
      <rect x="40" y="76" width="120" height="26" rx="13" fill={C.skin} />
      <ellipse cx="100" cy="88" rx="18" ry="7" fill="#f87171" opacity="0.7" />
      <g className="fa-slide">
        <rect x="64" y="66" width="72" height="44" rx="10" fill="#e0f2fe" opacity="0.6" stroke="#0ea5e9" strokeDasharray="4 3" strokeWidth="2" />
      </g>
      <text x="100" y="36" textAnchor="middle" fontSize="12" fontWeight="800" fill={C.ink}>{art.coverLoosely}</text>
    </Scene>
  );
}

export function NopeScene({ label = '' }: { label?: string }) {
  // The pill grows with the label (labels differ in length per language).
  const size = label.length > 26 ? 10.5 : 12;
  const width = Math.min(192, Math.max(100, label.length * size * 0.56 + 22));
  return (
    <Scene>
      <rect x={100 - width / 2} y="50" width={width} height="34" rx="10" fill={C.white} stroke="#94a3b8" />
      <text x="100" y="72" textAnchor="middle" fontSize={size} fontWeight="700" fill={C.ink}>{label}</text>
      <g className="fa-pulse">
        <circle cx="100" cy="67" r="52" fill="none" stroke={C.blood} strokeWidth="7" />
        <path d="M64 31 L136 103" stroke={C.blood} strokeWidth="7" strokeLinecap="round" />
      </g>
    </Scene>
  );
}
