import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLocale } from '../../utils/LocaleContext';
import { PreferenceService } from '../../services/preferenceService';
import type { StudentPreference } from '../../features/preferences/questions';
import './PreferencesPrompt.css';

/**
 * Invites a signed-in student to fill the housing & lifestyle questionnaire.
 * - variant "home": hidden once the student answered or chose "later".
 * - variant "dashboard": stays until answered; once answered becomes a small "edit" row.
 */
export default function PreferencesPrompt({ variant = 'home' }: { variant?: 'home' | 'dashboard' }) {
  const { isAuthenticated, isLoading, isTenant } = useAuth();
  const { locale } = useLocale();
  const location = useLocation();
  const ar = locale === 'ar';
  const [pref, setPref] = useState<StudentPreference | null | undefined>(undefined);

  const eligible = !isLoading && isAuthenticated && isTenant;

  useEffect(() => {
    if (!eligible) return;
    let alive = true;
    PreferenceService.getMine()
      .then((p) => alive && setPref(p))
      .catch(() => alive && setPref(undefined));
    return () => {
      alive = false;
    };
  }, [eligible]);

  if (!eligible || pref === undefined) return null;

  const next = encodeURIComponent(location.pathname + location.search);
  const href = `/preferences?next=${next}`;

  if (pref?.completedAt) {
    if (variant === 'home') return null;
    return (
      <div className="pp-saved">
        <span>{ar ? 'تفضيلات السكن محفوظة، ونستخدمها في اقتراحاتك.' : 'Your housing preferences are saved and used for your suggestions.'}</span>
        <Link to={href} className="pp-saved-link">
          {ar ? 'تعديل' : 'Edit'}
        </Link>
      </div>
    );
  }

  if (variant === 'home' && pref?.skippedAt) return null;

  return (
    <section className={`pp-card pp-card--${variant}`} aria-label={ar ? 'استبيان التفضيلات' : 'Preferences questionnaire'}>
      <div className="pp-text">
        <h2 className="pp-title">{ar ? 'دعنا نقترح عليك السكن الأنسب' : 'Let us suggest the right place for you'}</h2>
        <p className="pp-desc">
          {ar
            ? 'أجب عن أسئلة قصيرة عن ميزانيتك وجامعتك وأسلوب حياتك، لنقترح عليك سكنًا وزملاء يناسبونك.'
            : 'Answer a few short questions about your budget, university and lifestyle, and we will suggest places and roommates that suit you.'}
        </p>
      </div>
      <Link to={href} className="pp-btn">
        {ar ? 'ابدأ — دقيقتان' : 'Start — 2 minutes'}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {ar ? <path d="M19 12H5m6-6-6 6 6 6" /> : <path d="M5 12h14m-6-6 6 6-6 6" />}
        </svg>
      </Link>
    </section>
  );
}
