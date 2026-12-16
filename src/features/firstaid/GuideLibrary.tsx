/* "Learn first aid" tab: list of all guides, outside emergencies. */
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import GuideIcon from './GuideIcon';
import { GUIDE_IDS, type GuideId } from './guides';
import { localGuide, useFirstAidText } from './text';
import GuidePlayer from './GuidePlayer';
import { useT } from '../../lib/i18n';

export default function GuideLibrary() {
  const t = useT();
  const fa = useFirstAidText();
  const [open, setOpen] = useState<GuideId | null>(null);

  return (
    <div className="h-full overflow-y-auto px-4 pb-6 pt-4">
      <h1 className="text-2xl font-semibold text-ink">{t('firstAidGuides')}</h1>
      <p className="mt-1 text-sm text-muted">{fa.ui.learnIntro}</p>

      <div className="mt-4 grid gap-3">
        {GUIDE_IDS.map((gid) => localGuide(gid, fa)).map((g) => (
          <button
            key={g.id}
            onClick={() => setOpen(g.id)}
            className="flex items-center gap-4 rounded-lg bg-panel p-4 text-left shadow-sm ring-1 ring-line active:bg-accent-soft"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-strong"><GuideIcon id={g.id} className="h-6 w-6" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-bold text-ink">{g.title}</span>
              <span className="block text-sm text-muted">
                {g.summary} · {fa.ui.steps(g.steps.length)}
              </span>
            </span>
            <ChevronRight className="h-5 w-5 text-muted" aria-hidden />
          </button>
        ))}
      </div>

      {open && <GuidePlayer key={open} guideId={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
