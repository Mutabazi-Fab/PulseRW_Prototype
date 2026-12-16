/* The "Prototype - simulated data" label shown on every screen. */
import { FlaskConical } from 'lucide-react';
export default function PrototypeLabel({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-warn-soft px-2.5 py-0.5 text-[11px] font-semibold text-warn ring-1 ring-warn/30 ${className}`}
    >
      <FlaskConical className="h-3.5 w-3.5" aria-hidden />
      Prototype - simulated data
    </span>
  );
}
