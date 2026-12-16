/* Guides de secourisme – français. Premier jet : à faire relire par un
   francophone et par un professionnel de santé avant toute utilisation réelle. */
import type { FirstAidText } from './types';

/* Spaces before ? : ! » and after «, and between numbers and units, are
   non-breaking (French typography), so lines never break there. */
export const fr: FirstAidText = {
  guides: {
    'cpr-adult': {
      title: 'RCP – Adulte',
      summary: 'Ne respire pas normalement',
      steps: [
        { text: 'Vérifiez que les lieux sont sûrs. Tapotez ses épaules et criez « Est-ce que ça va ? »' },
        { text: 'Ne répond pas et ne respire pas normalement ? Les secours sont déjà demandés – gardez le téléphone sur haut-parleur.' },
        { text: 'Agenouillez-vous à côté. Placez le talon d’une main au centre de la poitrine, l’autre main par-dessus.' },
        { text: 'Appuyez fort et vite, sur 5 à 6 cm. Suivez le rythme : 100 à 120 par minute.' },
        { text: 'Laissez la poitrine remonter complètement après chaque compression. N’arrêtez pas avant que l’équipe prenne le relais.', detail: 'Si vous êtes formé : 2 insufflations toutes les 30 compressions.' },
      ],
    },
    'cpr-child': {
      title: 'RCP – Enfant (1 à 12 ans)',
      summary: 'Enfant qui ne respire pas normalement',
      steps: [
        { text: 'Vérifiez que les lieux sont sûrs. Touchez l’enfant et appelez-le fort par son prénom.' },
        { text: 'Basculez doucement la tête en arrière et levez le menton pour libérer les voies respiratoires.' },
        { text: 'Si vous êtes formé : donnez d’abord 5 insufflations douces.' },
        { text: 'Une main au centre de la poitrine. Enfoncez d’environ 5 cm, 100 à 120 fois par minute.' },
        { text: 'Continuez : 30 compressions, puis 2 insufflations si vous êtes formé. N’arrêtez pas avant l’arrivée des secours.' },
      ],
    },
    'cpr-baby': {
      title: 'RCP – Bébé (moins d’1 an)',
      summary: 'Bébé qui ne respire pas normalement',
      steps: [
        { text: 'Allongez le bébé sur le dos, sur une surface plane et dure.' },
        { text: 'Gardez la tête droite (pas trop basculée en arrière). Levez légèrement le menton.' },
        { text: 'Si vous êtes formé : couvrez la bouche et le nez avec votre bouche et donnez 5 petites insufflations.' },
        { text: 'Deux doigts au centre de la poitrine. Enfoncez d’environ 4 cm, 100 à 120 fois par minute.' },
        { text: '30 compressions, puis 2 petites insufflations si vous êtes formé. Continuez jusqu’à l’arrivée des secours.' },
      ],
    },
    bleeding: {
      title: 'Saignement grave',
      summary: 'Plaie qui saigne beaucoup',
      steps: [
        { text: 'Protégez vos mains si possible (gants ou sac plastique).' },
        { text: 'Appuyez fermement sur la plaie avec un linge propre ou votre main.' },
        { text: 'Continuez d’appuyer. Si le sang traverse, ajoutez un linge par-dessus – ne retirez pas le premier.' },
        { text: 'Aidez la personne à s’allonger et couvrez-la. Continuez d’appuyer jusqu’à l’arrivée de l’équipe.' },
      ],
    },
    recovery: {
      title: 'Position latérale de sécurité',
      summary: 'Inconscient mais respire',
      steps: [
        { text: 'Vérifiez qu’il respire. Basculez légèrement la tête en arrière pour garder les voies respiratoires ouvertes.' },
        { text: 'Agenouillez-vous à côté. Pliez le genou le plus éloigné et faites-le rouler doucement sur le côté, vers vous.' },
        { text: 'Basculez la tête en arrière pour qu’il respire et que les liquides s’écoulent de la bouche.' },
        { text: 'Restez avec lui et vérifiez sa respiration chaque minute.', detail: 'Blessure possible au cou ? Ne le tournez pas – gardez la tête immobile.' },
      ],
    },
    choking: {
      title: 'Étouffement',
      summary: 'Ne peut ni respirer, ni parler, ni tousser',
      steps: [
        { text: 'Demandez « Vous vous étouffez ? » S’il peut tousser, encouragez-le à continuer.' },
        { text: 'Penchez-le en avant. Donnez jusqu’à 5 claques fermes entre les omoplates.' },
        { text: 'Toujours bloqué ? Placez-vous derrière, poing au-dessus du nombril, tirez vers vous et vers le haut d’un coup sec – jusqu’à 5 fois.' },
        { text: 'S’il ne réagit plus, allongez-le et commencez la RCP.', detail: 'Bébé : 5 claques dans le dos, à plat ventre sur votre bras, puis 5 compressions avec 2 doigts.' },
      ],
    },
    road: {
      title: 'Accident de la route',
      summary: 'Accident avec des blessés',
      steps: [
        { text: 'Sécurisez les lieux : feux de détresse, prévenez les autres usagers, ne restez pas sur la route.' },
        { text: 'NE déplacez PAS la personne, sauf en cas de danger. Elle peut avoir une blessure au cou ou au dos.' },
        { text: 'NE retirez PAS le casque d’un motard. Seule l’équipe doit le faire.' },
        { text: 'Vérifiez la respiration. Appuyez fermement sur tout saignement important.' },
        { text: 'Couvrez-la et parlez-lui calmement. Ne lui donnez rien à manger ni à boire.' },
      ],
    },
    burns: {
      title: 'Brûlures',
      summary: 'Chaleur, feu ou liquide chaud',
      steps: [
        { label: '20 min', text: 'Refroidissez la brûlure sous l’eau courante fraîche pendant 20 minutes.' },
        { text: 'Retirez bagues, montres et vêtements près de la brûlure – sauf s’ils collent à la peau.' },
        { text: 'Couvrez sans serrer avec du film alimentaire ou un sac plastique propre.' },
        { label: 'Beurre · huile · dentifrice', text: 'NE mettez PAS de beurre, d’huile, de dentifrice ou de glace sur une brûlure.' },
        { text: 'Gardez la personne au chaud en attendant l’équipe.' },
      ],
    },
    seizure: {
      title: 'Convulsions',
      summary: 'Crise ou tremblements incontrôlés',
      steps: [
        { text: 'Restez calme et notez l’heure du début de la crise.' },
        { text: 'Éloignez les objets durs et mettez quelque chose de doux sous sa tête.' },
        { label: 'Rien dans la bouche', text: 'NE la maintenez PAS au sol et NE mettez RIEN dans sa bouche.' },
        { text: 'Quand les tremblements s’arrêtent, tournez-la sur le côté (position latérale de sécurité).' },
        { text: 'Restez avec elle. Dites à l’équipe si la crise a duré plus de 5 minutes.' },
      ],
    },
  },
  ui: {
    step: (n, total) => `Étape ${n} sur ${total}`,
    steps: (n) => `${n} étapes`,
    learnIntro: 'Apprenez maintenant pour être prêt en cas d’urgence.',
    adult: 'Adulte',
    child: 'Enfant',
    baby: 'Bébé',
    perMin: '/ min',
    pushOnBeat: 'Appuyez à chaque battement',
    bpm: 'Battements par minute',
    mute: 'Couper le son',
    unmute: 'Activer le son',
  },
  art: {
    areYouOk: 'Ça va ?',
    perMinute: 'par minute',
    gentleBreaths: 'insufflations douces',
    tiltChin: 'tête en arrière · menton',
    rollSide: 'tourner sur le côté',
    softHead: 'doux sous la tête',
    pressFirmly: 'appuyer fort',
    addCloth: 'ajouter un linge, appuyer',
    cough: 'toussez !',
    backBlows: '5 claques dans le dos',
    inAndUp: 'vers soi et en haut',
    keepStill: 'tête et cou immobiles',
    helmetOn: 'garder le casque',
    coverLoosely: 'couvrir sans serrer',
  },
};
