/* SVG icon for each first aid guide (lucide icon set). */
import { Baby, BedSingle, Droplet, Flame, HeartPulse, PersonStanding, TriangleAlert, Wind, Zap, type LucideProps } from 'lucide-react';
import type { GuideId } from './guides';

const ICONS = {
  'cpr-adult': HeartPulse,
  'cpr-child': PersonStanding,
  'cpr-baby': Baby,
  bleeding: Droplet,
  recovery: BedSingle,
  choking: Wind,
  road: TriangleAlert,
  burns: Flame,
  seizure: Zap,
} satisfies Record<GuideId, unknown>;

export default function GuideIcon({ id, ...props }: { id: GuideId } & LucideProps) {
  const Icon = ICONS[id];
  return <Icon aria-hidden {...props} />;
}
