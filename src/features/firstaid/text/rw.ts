/* Amabwiriza y'ubutabazi bw'ibanze – Kinyarwanda. FIRST DRAFT: have it checked
   by a native speaker and a health professional before any real use. */
import type { FirstAidText } from './types';

export const rw: FirstAidText = {
  guides: {
    'cpr-adult': {
      title: 'CPR – Umuntu mukuru',
      summary: 'Ntahumeka neza',
      steps: [
        { text: 'Reba ko aho hantu hatekanye. Kora ku ntugu ze uvuge cyane uti “Urumva?”' },
        { text: 'Ntasubiza kandi ntahumeka neza? Ubufasha bwamaze gusabwa – shyira telefoni ku ijwi riranguruye.' },
        { text: 'Pfukama iruhande rwe. Shyira igice cyo hasi cy’ikiganza kimwe hagati mu gituza, ikindi kiganza hejuru yacyo.' },
        { text: 'Kanda cyane kandi vuba, cm 5–6 z’ubujyakuzimu. Kurikiza injyana: inshuro 100–120 ku munota.' },
        { text: 'Reka igituza gisubire hejuru nyuma ya buri gukanda. Ntuhagarike kugeza abatabazi bagusimbuye.', detail: 'Niba warabyigiye: tanga umwuka 2 nyuma ya buri gukanda 30.' },
      ],
    },
    'cpr-child': {
      title: 'CPR – Umwana (imyaka 1–12)',
      summary: 'Umwana udahumeka neza',
      steps: [
        { text: 'Reba ko hatekanye. Kora ku mwana umuhamagare izina rye cyane.' },
        { text: 'Subiza umutwe inyuma buhoro, uzamure akananwa kugira ngo inzira y’umwuka ifunguke.' },
        { text: 'Niba warabyigiye: banza utange umwuka 5 buhoro.' },
        { text: 'Koresha ikiganza kimwe hagati mu gituza. Kanda nka cm 5, inshuro 100–120 ku munota.' },
        { text: 'Komeza: kanda 30, hanyuma umwuka 2 niba warabyigiye. Ntuhagarike kugeza ubufasha bugeze.' },
      ],
    },
    'cpr-baby': {
      title: 'CPR – Uruhinja (munsi y’umwaka 1)',
      summary: 'Uruhinja rudahumeka neza',
      steps: [
        { text: 'Ryamisha uruhinja ku mugongo ahantu harambuye kandi hakomeye.' },
        { text: 'Umutwe ugume uringaniye (utasubijwe inyuma cyane). Zamura akananwa gato.' },
        { text: 'Niba warabyigiye: pfuka umunwa n’amazuru byarwo n’umunwa wawe, uhuhe buhoro inshuro 5.' },
        { text: 'Koresha intoki 2 hagati mu gituza. Kanda nka cm 4, inshuro 100–120 ku munota.' },
        { text: 'Kanda 30, hanyuma uhuhe buhoro 2 niba warabyigiye. Komeza kugeza ubufasha bugeze.' },
      ],
    },
    bleeding: {
      title: 'Kuva amaraso menshi',
      summary: 'Igikomere kiva amaraso menshi',
      steps: [
        { text: 'Rinda intoki zawe niba bishoboka (gants cyangwa isashe).' },
        { text: 'Kanda cyane ku gikomere ukoresheje igitambaro gisukuye cyangwa ikiganza cyawe.' },
        { text: 'Komeza ukande. Amaraso nanyura mu gitambaro, ongeraho ikindi hejuru – ntukureho icya mbere.' },
        { text: 'Mufashe aryame kandi umworose. Komeza ukande kugeza abatabazi bahageze.' },
      ],
    },
    recovery: {
      title: 'Kuryamisha ku ruhande',
      summary: 'Yataye ubwenge ariko arahumeka',
      steps: [
        { text: 'Reba ko ahumeka. Subiza umutwe inyuma gato kugira ngo inzira y’umwuka ikomeze ifunguye.' },
        { text: 'Pfukama iruhande rwe. Hina ivi rya kure, umuhindukize buhoro ku ruhande, akwerekeyeho.' },
        { text: 'Subiza umutwe inyuma kugira ngo ahumeke kandi ibiri mu kanwa bisohoke.' },
        { text: 'Guma iruhande rwe, urebe ko ahumeka buri munota.', detail: 'Ashobora kuba yakomeretse ijosi? Ntumuhindukize – umutwe we ntunyeganyege.' },
      ],
    },
    choking: {
      title: 'Kunigwa n’ikintu',
      summary: 'Ntashobora guhumeka, kuvuga cyangwa gukorora',
      steps: [
        { text: 'Mubaze uti “Hari ikikunize?” Niba ashobora gukorora, mushishikarize gukomeza gukorora.' },
        { text: 'Mwunamishe imbere. Mukubite inshuro zigera kuri 5 hagati y’ibitugu.' },
        { text: 'Biracyanga? Jya inyuma ye, igipfunsi hejuru y’umukondo, ukurure ugana kuri wowe no hejuru vuba – inshuro zigera kuri 5.' },
        { text: 'Niba atagisubiza, muryamishe utangire CPR.', detail: 'Uruhinja: rukubite 5 ku mugongo rwubitse ku kuboko kwawe, hanyuma ukande 5 ku gituza n’intoki 2.' },
      ],
    },
    road: {
      title: 'Umutekano ku mpanuka yo mu muhanda',
      summary: 'Impanuka irimo abakomeretse',
      steps: [
        { text: 'Banza ucunge umutekano: tsa amatara yo kuburira, burira abandi bakoresha umuhanda, wowe ntujye mu muhanda.' },
        { text: 'NTIMWIMURE keretse ari mu kaga. Ashobora kuba yakomeretse ijosi cyangwa umugongo.' },
        { text: 'NTUKURE ingofero (casque) y’umumotari. Abatabazi bonyine ni bo babikora.' },
        { text: 'Reba ko ahumeka. Kanda cyane aho amaraso menshi ava.' },
        { text: 'Mworose kandi umuvugishe utuje. Ntumuhe ibyo kurya cyangwa kunywa.' },
      ],
    },
    burns: {
      title: 'Ubushye',
      summary: 'Ubushyuhe, umuriro cyangwa amazi ashyushye',
      steps: [
        { label: 'Imin 20', text: 'Shyira ahahiye munsi y’amazi akonje atemba mu minota 20.' },
        { text: 'Kuramo impeta, isaha n’imyenda biri hafi y’ahahiye – keretse byafashe ku ruhu.' },
        { text: 'Hapfuke utahakanda ukoresheje plastiki isukuye.' },
        { label: 'Amavuta · umuti w’amenyo', text: 'NTUSHYIRE amavuta, umuti w’amenyo cyangwa urubura ku bushye.' },
        { text: 'Mworose mu gihe mutegereje abatabazi.' },
      ],
    },
    seizure: {
      title: 'Igicuri',
      summary: 'Gutigita atabishaka',
      steps: [
        { text: 'Tuza kandi wandike isaha igicuri cyatangiriyeho.' },
        { text: 'Kuraho ibintu bikomeye, ushyire ikintu cyoroshye munsi y’umutwe we.' },
        { label: 'Nta kintu mu kanwa', text: 'NTUMUFATE ku ngufu kandi NTUGIRE ikintu ushyira mu kanwa ke.' },
        { text: 'Gutigita nibihagarara, muryamishe ku ruhande.' },
        { text: 'Guma iruhande rwe. Bwira abatabazi niba cyamaze iminota irenga 5.' },
      ],
    },
  },
  ui: {
    step: (n, total) => `Intambwe ${n} kuri ${total}`,
    steps: (n) => `intambwe ${n}`,
    learnIntro: 'Iga ubu, kugira ngo witegure igihe cy’ibyago.',
    adult: 'Mukuru',
    child: 'Umwana',
    baby: 'Uruhinja',
    perMin: '/ umunota',
    pushOnBeat: 'Kanda kuri buri jwi',
    bpm: 'Inshuro ku munota',
    mute: 'Funga ijwi',
    unmute: 'Fungura ijwi',
  },
  art: {
    areYouOk: 'Urumva?',
    perMinute: 'ku munota',
    gentleBreaths: 'umwuka buhoro',
    tiltChin: 'umutwe inyuma · akananwa',
    rollSide: 'mushyire ku ruhande',
    softHead: 'icyoroshye munsi y’umutwe',
    pressFirmly: 'kanda cyane',
    addCloth: 'ongeraho igitambaro',
    cough: 'korora!',
    backBlows: 'inshuro 5 ku mugongo',
    inAndUp: 'kurura uzamura',
    keepStill: 'umutwe n’ijosi bituze',
    helmetOn: 'ntukuremo casque',
    coverLoosely: 'pfuka utakanda',
  },
};
