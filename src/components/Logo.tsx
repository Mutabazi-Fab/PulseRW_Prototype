/* PulseRW logo (heartbeat line). Not related to any real organisation. */
export default function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-14 w-14 rounded-lg' : 'h-8 w-8 rounded-lg';
  const text = size === 'lg' ? 'text-3xl' : 'text-lg';
  return (
    <div className="flex items-center gap-2">
      <div className={`grid place-items-center bg-accent-fill ${box}`}>
        <svg viewBox="0 0 24 24" className="h-3/5 w-3/5" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12h4l2.5-6 4.5 12 2.5-6H22" />
        </svg>
      </div>
      <span className={`font-semibold tracking-tight text-ink ${text}`}>
        Pulse<span className="text-accent-strong">RW</span>
      </span>
    </div>
  );
}
