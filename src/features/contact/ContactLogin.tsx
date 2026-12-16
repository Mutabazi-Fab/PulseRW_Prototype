/* Contact app login: pick one of the emergency contacts listed in the demo profiles. */
import { ChevronRight } from 'lucide-react';
import { useSim } from '../../store/store';
import { contactLogin, setContactLang } from '../../store/contactActions';
import { useT } from '../../lib/i18n';
import Logo from '../../components/Logo';
import Avatar from '../../components/Avatar';
import LanguageSwitch from '../../components/LanguageSwitch';

export default function ContactLogin() {
  const s = useSim();
  const t = useT();

  // One account per phone number, with everyone who lists that person.
  const accounts = new Map<string, { name: string; for: string[] }>();
  for (const p of s.patients) {
    for (const c of p.contacts) {
      if (!c.phone.trim() || !c.name.trim()) continue;
      const acc = accounts.get(c.phone) ?? { name: c.name, for: [] };
      acc.for.push(`${p.fullName} (${c.relationship})`);
      accounts.set(c.phone, acc);
    }
  }

  return (
    <div className="h-full overflow-y-auto px-6 pb-8 pt-6">
      <div className="flex items-center justify-between">
        <Logo />
        <LanguageSwitch value={s.contactApp.lang} onChange={setContactLang} />
      </div>
      <h1 className="mt-8 text-2xl font-semibold text-ink">{t('caTitle')}</h1>
      <p className="mt-2 text-muted">{t('caIntro')}</p>

      <p className="mt-8 text-sm font-semibold text-muted">{t('caPick')}</p>
      <div className="mt-3 space-y-2">
        {[...accounts].map(([phone, acc]) => (
          <button
            key={phone}
            onClick={() => contactLogin(phone)}
            className="flex w-full items-center gap-3 rounded-lg bg-panel p-3 text-left ring-1 ring-line active:bg-accent-soft"
          >
            <Avatar name={acc.name} size={44} />
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-ink">{acc.name}</span>
              <span className="block text-sm text-muted">
                {t('caContactFor')} {acc.for.join(', ')}
              </span>
            </span>
            <ChevronRight className="h-5 w-5 text-muted" aria-hidden />
          </button>
        ))}
      </div>
    </div>
  );
}
