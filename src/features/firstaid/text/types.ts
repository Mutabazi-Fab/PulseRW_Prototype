/* Shape of one language file in this folder (en.ts, fr.ts, rw.ts). */
import type { GuideId } from '../guides';

export interface StepText {
  text: string;
  detail?: string; // extra tip shown in a blue box
  label?: string; // caption drawn inside the illustration (burns, "don't" steps)
}

export interface GuideText {
  title: string;
  summary: string;
  steps: StepText[]; // same number and order as GUIDE_STEPS in guides.ts
}

export interface FirstAidText {
  guides: Record<GuideId, GuideText>;
  /** Labels around the guide (header, CPR tabs, metronome). */
  ui: {
    step: (n: number, total: number) => string;
    steps: (n: number) => string;
    learnIntro: string;
    adult: string;
    child: string;
    baby: string;
    perMin: string;
    pushOnBeat: string;
    bpm: string;
    mute: string;
    unmute: string;
  };
  /** Short captions drawn inside the animations. Keep them under ~26 characters. */
  art: {
    areYouOk: string;
    perMinute: string;
    gentleBreaths: string;
    tiltChin: string;
    rollSide: string;
    softHead: string;
    pressFirmly: string;
    addCloth: string;
    cough: string;
    backBlows: string;
    inAndUp: string;
    keepStill: string;
    helmetOn: string;
    coverLoosely: string;
  };
}
