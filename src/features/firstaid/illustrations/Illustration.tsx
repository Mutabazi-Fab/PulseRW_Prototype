/* Picks the animated scene for a guide step. */
import type { GuideStep } from '../text';
import './illustrations.css';
import {
  AirwayScene, BreathsScene, CompressScene, CushionScene, HandsScene, PhoneScene,
  RecoveryScene, SafetyScene, TimerScene, WarmScene,
} from './scenesBody';
import {
  BackblowScene, ClothScene, CoughScene, CoverScene, HazardScene, HelmetScene,
  NopeScene, PressScene, StillScene, ThrustScene, WaterScene,
} from './scenesInjury';

export default function Illustration({ step }: { step: GuideStep }) {
  switch (step.art) {
    case 'safety': return <SafetyScene />;
    case 'phone': return <PhoneScene />;
    case 'hands': return <HandsScene />;
    case 'compress': return <CompressScene variant={step.variant} />;
    case 'breaths': return <BreathsScene />;
    case 'airway': return <AirwayScene />;
    case 'recovery': return <RecoveryScene />;
    case 'warm': return <WarmScene />;
    case 'timer': return <TimerScene />;
    case 'cushion': return <CushionScene />;
    case 'press': return <PressScene />;
    case 'cloth': return <ClothScene />;
    case 'cough': return <CoughScene />;
    case 'backblow': return <BackblowScene />;
    case 'thrust': return <ThrustScene />;
    case 'hazard': return <HazardScene />;
    case 'still': return <StillScene />;
    case 'helmet': return <HelmetScene />;
    case 'water': return <WaterScene label={step.label} />;
    case 'cover': return <CoverScene />;
    case 'nope': return <NopeScene label={step.label} />;
  }
}
