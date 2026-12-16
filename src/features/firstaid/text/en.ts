/* First aid guides – English. Have medical content reviewed before real use. */
import type { FirstAidText } from './types';

export const en: FirstAidText = {
  guides: {
    'cpr-adult': {
      title: 'CPR – Adult',
      summary: 'Not breathing normally',
      steps: [
        { text: 'Check the area is safe. Tap their shoulders and shout “Are you OK?”' },
        { text: 'Not responding and not breathing normally? Help is already requested – keep the phone on speaker.' },
        { text: 'Kneel beside them. Put the heel of one hand in the centre of the chest, other hand on top.' },
        { text: 'Push hard and fast, 5–6 cm deep. Follow the beat: 100–120 per minute.' },
        { text: 'Let the chest rise fully after each push. Do not stop until the crew takes over.', detail: 'If trained: give 2 rescue breaths after every 30 pushes.' },
      ],
    },
    'cpr-child': {
      title: 'CPR – Child (1 to 12 years)',
      summary: 'Child not breathing normally',
      steps: [
        { text: 'Check it is safe. Tap the child and call their name loudly.' },
        { text: 'Tilt the head back gently and lift the chin to open the airway.' },
        { text: 'If trained: give 5 gentle rescue breaths first.' },
        { text: 'Use one hand in the centre of the chest. Push about 5 cm deep, 100–120 per minute.' },
        { text: 'Keep going: 30 pushes, then 2 breaths if trained. Do not stop until help arrives.' },
      ],
    },
    'cpr-baby': {
      title: 'CPR – Baby (under 1 year)',
      summary: 'Baby not breathing normally',
      steps: [
        { text: 'Lay the baby on their back on a firm, flat surface.' },
        { text: 'Keep the head level (not tilted far back). Lift the chin slightly.' },
        { text: 'If trained: cover mouth and nose with your mouth and give 5 gentle puffs.' },
        { text: 'Use 2 fingers in the centre of the chest. Push about 4 cm deep, 100–120 per minute.' },
        { text: '30 pushes, then 2 gentle puffs if trained. Keep going until help arrives.' },
      ],
    },
    bleeding: {
      title: 'Severe bleeding',
      summary: 'Heavy bleeding from a wound',
      steps: [
        { text: 'Protect your hands if you can (gloves or a plastic bag).' },
        { text: 'Press firmly on the wound with a clean cloth or your hand.' },
        { text: 'Keep pressing. If blood soaks through, add more cloth on top – do not lift the first one.' },
        { text: 'Help them lie down and keep them warm. Keep pressing until the crew arrives.' },
      ],
    },
    recovery: {
      title: 'Recovery position',
      summary: 'Unconscious but breathing',
      steps: [
        { text: 'Check they are breathing. Tilt the head back slightly to keep the airway open.' },
        { text: 'Kneel beside them. Bend the far knee up and roll them gently onto their side, towards you.' },
        { text: 'Tilt the head back so they can breathe and any fluid can drain from the mouth.' },
        { text: 'Stay with them and check their breathing every minute.', detail: 'Possible neck injury? Do not roll them – keep the head still.' },
      ],
    },
    choking: {
      title: 'Choking',
      summary: 'Cannot breathe, speak or cough',
      steps: [
        { text: 'Ask “Are you choking?” If they can cough, encourage them to keep coughing.' },
        { text: 'Lean them forward. Give up to 5 firm blows between the shoulder blades.' },
        { text: 'Still choking? Stand behind, fist above the belly button, pull in and up sharply – up to 5 times.' },
        { text: 'If they become unresponsive, lay them down and start CPR.', detail: 'Babies: 5 back blows face-down on your arm, then 5 chest pushes with 2 fingers.' },
      ],
    },
    road: {
      title: 'Road accident safety',
      summary: 'Crash scene with injured people',
      steps: [
        { text: 'Make the scene safe: hazard lights on, warn traffic, stay off the road yourself.' },
        { text: 'Do NOT move the person unless they are in danger. They may have a neck or back injury.' },
        { text: 'Do NOT remove a motorcyclist’s helmet. Only the crew should do this.' },
        { text: 'Check breathing. Press firmly on any heavy bleeding.' },
        { text: 'Keep them warm and talk calmly. Give nothing to eat or drink.' },
      ],
    },
    burns: {
      title: 'Burns',
      summary: 'Heat, fire or hot liquid',
      steps: [
        { label: '20 min', text: 'Cool the burn under cool running water for 20 minutes.' },
        { text: 'Remove rings, watches and clothing near the burn – unless stuck to the skin.' },
        { text: 'Cover loosely with cling film or a clean plastic bag.' },
        { label: 'Butter · oil · toothpaste · ice', text: 'Do NOT put butter, oil, toothpaste or ice on a burn.' },
        { text: 'Keep the person warm while you wait for the crew.' },
      ],
    },
    seizure: {
      title: 'Seizures',
      summary: 'Fits or uncontrolled shaking',
      steps: [
        { text: 'Stay calm and note the time the seizure started.' },
        { text: 'Move hard objects away and put something soft under their head.' },
        { label: 'Nothing in the mouth', text: 'Do NOT hold them down and do NOT put anything in their mouth.' },
        { text: 'When the shaking stops, roll them onto their side (recovery position).' },
        { text: 'Stay with them. Tell the crew if it lasted more than 5 minutes.' },
      ],
    },
  },
  ui: {
    step: (n, total) => `Step ${n} of ${total}`,
    steps: (n) => `${n} steps`,
    learnIntro: 'Learn now, so you are ready in an emergency.',
    adult: 'Adult',
    child: 'Child',
    baby: 'Baby',
    perMin: '/ min',
    pushOnBeat: 'Push on every beat',
    bpm: 'Beats per minute',
    mute: 'Mute beat',
    unmute: 'Unmute beat',
  },
  art: {
    areYouOk: 'Are you OK?',
    perMinute: 'per minute',
    gentleBreaths: 'gentle breaths',
    tiltChin: 'tilt head · lift chin',
    rollSide: 'roll gently onto the side',
    softHead: 'soft under the head',
    pressFirmly: 'press firmly',
    addCloth: 'add cloth – keep pressing',
    cough: 'cough!',
    backBlows: '5 back blows',
    inAndUp: 'in and up',
    keepStill: 'keep head and neck still',
    helmetOn: 'keep the helmet ON',
    coverLoosely: 'cover loosely',
  },
};
