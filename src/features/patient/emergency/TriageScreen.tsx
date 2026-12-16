/* Calm assistant: one question at a time, big Yes / No buttons. Never a diagnosis. */
import { CircleCheck, MessageSquare } from 'lucide-react';
import type { Incident, TriageKey } from '../../../store/types';
import { answerTriage } from '../../../store/actions';
import { nextQuestion, TRIAGE_ORDER } from '../../../lib/triage';
import { useT, type TKey } from '../../../lib/i18n';

const QUESTION: Record<TriageKey, TKey> = {
  breathing: 'qBreathing',
  conscious: 'qConscious',
  bleeding: 'qBleeding',
  roadAccident: 'qRoad',
};

function Bubble({ from, children }: { from: 'bot' | 'me'; children: string }) {
  return from === 'bot' ? (
    <div className="flex items-end gap-2">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-fill text-on-accent"><MessageSquare className="h-4 w-4" aria-hidden /></span>
      <p className="max-w-[80%] rounded-lg rounded-bl-sm bg-panel px-4 py-2.5 text-[15px] text-ink shadow-sm">{children}</p>
    </div>
  ) : (
    <p className="ml-auto max-w-[60%] rounded-lg rounded-br-sm bg-accent-fill px-4 py-2.5 text-[15px] font-semibold text-on-accent">{children}</p>
  );
}

export default function TriageScreen({ incident, onSkip }: { incident: Incident; onSkip: () => void }) {
  const t = useT();
  const key = nextQuestion(incident.triage);
  if (!key) return null;

  const answered = TRIAGE_ORDER.filter((k) => incident.triage[k] !== undefined);
  const number = TRIAGE_ORDER.indexOf(key) + 1;

  return (
    <div className="flex h-full flex-col bg-accent-soft">
      <div className="bg-ok px-5 py-3 text-white">
        <p className="flex items-center gap-2 text-lg font-bold"><CircleCheck className="h-5 w-5" aria-hidden />{t('requestSent')}</p>
        <p className="text-sm opacity-90">
          <span className="code">#{incident.number}</span> · {incident.area}
        </p>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <Bubble from="bot">{t('triageIntro')}</Bubble>
        {answered.map((k) => (
          <div key={k} className="space-y-2">
            <Bubble from="bot">{t(QUESTION[k])}</Bubble>
            <Bubble from="me">{incident.triage[k] ? t('yes') : t('no')}</Bubble>
          </div>
        ))}
      </div>

      <div key={key} className="slide-up space-y-3 rounded-t-3xl bg-panel p-5 shadow-[0_-8px_24px_rgba(15,23,42,0.08)]">
        <p className="text-center text-sm font-semibold text-muted">Question {number} of {TRIAGE_ORDER.length}</p>
        <p className="text-center text-[26px] font-semibold leading-tight text-ink">{t(QUESTION[key])}</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => answerTriage(incident.id, key, true)}
            className="h-24 rounded-xl bg-accent-fill text-3xl font-bold text-on-accent shadow-sm active:bg-accent-fill-hover"
          >
            {t('yes')}
          </button>
          <button
            onClick={() => answerTriage(incident.id, key, false)}
            className="h-24 rounded-xl bg-ink text-3xl font-bold text-white shadow-sm active:bg-ink/85"
          >
            {t('no')}
          </button>
        </div>
        <p className="text-center text-xs text-muted">{t('notDiagnosis')}</p>
        <button onClick={onSkip} className="w-full text-sm font-semibold text-muted underline">
          {t('skip')}
        </button>
      </div>
    </div>
  );
}
