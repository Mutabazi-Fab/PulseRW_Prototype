/* Small coloured tags used in the dispatch and crew views. */
import type { AmbStatus, Priority, Source } from '../store/types';
import { PRIORITY_META, SOURCE_META, STATUS_META, UNKNOWN_META } from '../lib/status';

export function StatusBadge({ status, unknown = false }: { status: AmbStatus; unknown?: boolean }) {
  const meta = unknown ? UNKNOWN_META : STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${meta.badge}`}>
      <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} />
      {meta.label}
    </span>
  );
}

export function PriorityTag({ priority }: { priority: Priority }) {
  const meta = PRIORITY_META[priority];
  return (
    <span className={`whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] font-bold ${meta.badge}`}>
      {meta.label}
    </span>
  );
}

export function SourceTag({ source }: { source: Source }) {
  const meta = SOURCE_META[source];
  const style =
    source === 'crash_device'
      ? 'bg-sos-soft text-sos ring-sos/25'
      : 'bg-accent-soft text-accent-strong ring-accent/40';
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${style}`}>
      <meta.icon className="h-3.5 w-3.5" aria-hidden />
      {meta.label}
    </span>
  );
}

/** "self-reported" marker for profile fields. */
export function SelfReported() {
  return (
    <span className="rounded bg-hover px-1.5 py-0.5 text-[10px] font-medium text-muted">
      self-reported
    </span>
  );
}
