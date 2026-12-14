import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useLocale } from '../utils/LocaleContext';
import { PreferenceService } from '../services/preferenceService';
import { track } from '../services/tracker';
import {
  QUESTIONNAIRE_VERSION,
  UNIVERSITY_OPTIONS,
  STUDY_YEAR_OPTIONS,
  BUDGET_OPTIONS,
  ROOM_OPTIONS,
  DISTANCE_OPTIONS,
  AMENITY_OPTIONS,
  MAX_AMENITIES,
  DURATION_OPTIONS,
  SLEEP_OPTIONS,
  STUDY_OPTIONS,
  SMOKING_OPTIONS,
  GUESTS_OPTIONS,
  COOKING_OPTIONS,
  QUIET_SCALE,
  CLEAN_SCALE,
} from '../features/preferences/questions';
import type { ChoiceOption, Lifestyle, StudentPreference } from '../features/preferences/questions';
import './PreferencesPage.css';

type Step = 0 | 1 | 2;

const sameValue = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

type Txt = { ar: string; en: string };
const pick = (ar: boolean, o: Txt) => (ar ? o.ar : o.en);

function Choices<V>({
  ar,
  options,
  value,
  onPick,
  columns,
}: {
  ar: boolean;
  options: ChoiceOption<V>[];
  value: V | null | undefined;
  onPick: (v: V) => void;
  columns?: number;
}) {
  return (
    <div className="pref-choices" style={columns ? ({ '--pref-cols': columns } as React.CSSProperties) : undefined} role="radiogroup">
      {options.map((o) => {
        const active = value !== undefined && sameValue(value, o.value);
        return (
          <button
            key={JSON.stringify(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            className={`pref-choice${active ? ' is-active' : ''}`}
            onClick={() => onPick(o.value)}
          >
            <span className="pref-choice-label">{pick(ar, o.label)}</span>
            {o.hint && <span className="pref-choice-hint">{pick(ar, o.hint)}</span>}
          </button>
        );
      })}
    </div>
  );
}

function Scale({ ar, value, onPick, ends }: { ar: boolean; value?: number; onPick: (v: number) => void; ends: { low: Txt; high: Txt } }) {
  return (
    <div className="pref-scale">
      <div className="pref-scale-row" role="radiogroup">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            className={`pref-scale-dot${value === n ? ' is-active' : ''}`}
            onClick={() => onPick(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="pref-scale-ends">
        <span>{pick(ar, ends.low)}</span>
        <span>{pick(ar, ends.high)}</span>
      </div>
    </div>
  );
}

let qSeq = 0;
function Q({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  const [titleId] = useState(() => `pref-q-${++qSeq}`);
  return (
    <div className="pref-q" role="group" aria-labelledby={titleId}>
      <h3 id={titleId} className="pref-q-title">
        {title}
      </h3>
      {note && <p className="pref-q-note">{note}</p>}
      {children}
    </div>
  );
}

export default function PreferencesPage() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/dashboard';

  const [step, setStep] = useState<Step>(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);

  // Answers
  const [university, setUniversity] = useState<string>('');
  const [studyYear, setStudyYear] = useState<number | null>(null);
  const [budget, setBudget] = useState<[number, number | null] | null>(null);
  const [roomPreference, setRoomPreference] = useState<string | null>(null);
  const [maxDistanceKm, setMaxDistanceKm] = useState<number | null | undefined>(undefined);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [stayDuration, setStayDuration] = useState<string | null>(null);
  const [lifestyle, setLifestyle] = useState<Lifestyle>({});
  const [allowMatching, setAllowMatching] = useState(true);

  const t = (a: string, e: string) => (ar ? a : e);
  const label = (o: { ar: string; en: string }) => (ar ? o.ar : o.en);

  useEffect(() => {
    let alive = true;
    track('questionnaire_start');
    PreferenceService.getMine()
      .then((p) => {
        if (!alive || !p) return;
        setHasSaved(Boolean(p.completedAt));
        setUniversity(p.university || '');
        setStudyYear(p.studyYear ?? null);
        if (p.budgetMin != null || p.budgetMax != null) setBudget([p.budgetMin ?? 0, p.budgetMax ?? null]);
        setRoomPreference(p.roomPreference ?? null);
        if (p.completedAt) setMaxDistanceKm(p.maxDistanceKm ?? null);
        setAmenities(p.mustHaveAmenities || []);
        setStayDuration(p.stayDuration ?? null);
        setLifestyle((p.lifestyle as Lifestyle) || {});
        setAllowMatching(p.allowMatching !== false);
      })
      .catch(() => {
        /* first time — nothing saved yet */
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const setLife = <K extends keyof Lifestyle>(key: K, value: Lifestyle[K]) =>
    setLifestyle((prev) => ({ ...prev, [key]: prev[key] === value ? undefined : value }));

  const toggleAmenity = (value: string) =>
    setAmenities((prev) =>
      prev.includes(value) ? prev.filter((a) => a !== value) : prev.length >= MAX_AMENITIES ? prev : [...prev, value],
    );

  const answeredCount = useMemo(() => {
    const housing = [university, studyYear, budget, roomPreference, maxDistanceKm !== undefined ? 1 : null, amenities.length ? 1 : null, stayDuration];
    const life = Object.values(lifestyle).filter((v) => v !== undefined && v !== null);
    return housing.filter((v) => v !== null && v !== '' && v !== undefined).length + life.length;
  }, [university, studyYear, budget, roomPreference, maxDistanceKm, amenities, stayDuration, lifestyle]);

  const handleSkip = async () => {
    track('questionnaire_skip', { metadata: { step } });
    try {
      if (!hasSaved) await PreferenceService.skip();
    } catch {
      /* ignore */
    }
    navigate(next, { replace: true });
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const cleanLifestyle = Object.fromEntries(
      Object.entries(lifestyle).filter(([, v]) => v !== undefined && v !== null),
    ) as Lifestyle;
    const payload: StudentPreference = {
      university: university || null,
      studyYear,
      budgetMin: budget ? budget[0] : null,
      budgetMax: budget ? budget[1] : null,
      roomPreference,
      maxDistanceKm: maxDistanceKm === undefined ? null : maxDistanceKm,
      mustHaveAmenities: amenities,
      stayDuration,
      lifestyle: Object.keys(cleanLifestyle).length ? cleanLifestyle : null,
      allowMatching,
      questionnaireVersion: QUESTIONNAIRE_VERSION,
    };
    try {
      await PreferenceService.save(payload);
      track('questionnaire_complete', { metadata: { answered: answeredCount, allowMatching } });
      setDone(true);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } catch (e: any) {
      setError(e?.message || t('تعذّر حفظ إجاباتك، حاول مرة أخرى.', "We couldn't save your answers. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  const goTo = (s: Step) => {
    setStep(s);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // ── done ─────────────────────────────────────────────────────────────────
  if (done) {
    const browseUrl = university ? `/properties?university=${encodeURIComponent(university)}` : '/properties';
    return (
      <main className="pref-page">
        <div className="container pref-shell pref-done">
          <span className="pref-done-mark" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
          </span>
          <h1 className="pref-title">{t('تم حفظ إجاباتك', 'Your answers are saved')}</h1>
          <p className="pref-lead">
            {t(
              'سنستخدمها لنقترح عليك السكن المناسب، وقريبًا الزملاء الأنسب لك. يمكنك تعديلها في أي وقت من حسابك.',
              "We'll use them to suggest the right place for you, and soon the right roommates. You can change them any time from your account.",
            )}
          </p>
          <div className="pref-actions pref-actions--center">
            <Link to={browseUrl} className="pref-btn pref-btn--primary">
              {university ? t(`تصفّح السكن قرب ${university}`, `Browse housing near ${university}`) : t('تصفّح العقارات', 'Browse properties')}
            </Link>
            <button type="button" className="pref-btn pref-btn--ghost" onClick={() => navigate(next, { replace: true })}>
              {t('العودة', 'Go back')}
            </button>
          </div>
        </div>
      </main>
    );
  }

  const steps = [t('سكنك', 'Your housing'), t('أسلوب حياتك', 'Your lifestyle'), t('الخصوصية', 'Privacy')];

  return (
    <main className="pref-page">
      <div className="container pref-shell">
        <header className="pref-head">
          <div>
            <h1 className="pref-title">{t('ساعدنا نعرفك', 'Help us get to know you')}</h1>
            <p className="pref-lead">
              {t(
                'دقيقتان فقط، وكل الأسئلة اختيارية. إجاباتك تساعدنا نقترح عليك السكن المناسب، والزملاء الأنسب لك لاحقًا.',
                'Two minutes, and every question is optional. Your answers help us suggest the right place, and later the right roommates.',
              )}
            </p>
          </div>
          <button type="button" className="pref-skip" onClick={handleSkip}>
            {hasSaved ? t('إلغاء', 'Cancel') : t('لاحقًا', 'Later')}
          </button>
        </header>

        <ol className="pref-steps" aria-label={t('خطوات الاستبيان', 'Questionnaire steps')}>
          {steps.map((s, i) => (
            <li key={s} className={`pref-step${i === step ? ' is-current' : ''}${i < step ? ' is-done' : ''}`}>
              <button type="button" onClick={() => goTo(i as Step)} aria-current={i === step ? 'step' : undefined}>
                <span className="pref-step-num">{i + 1}</span>
                <span className="pref-step-label">{s}</span>
              </button>
            </li>
          ))}
        </ol>

        {loading ? (
          <div className="pref-loading" aria-busy="true" />
        ) : (
          <form className="pref-form" onSubmit={(e) => e.preventDefault()}>
            {step === 0 && (
              <>
                <Q title={t('جامعتك', 'Your university')}>
                  <select className="pref-select" value={university} onChange={(e) => setUniversity(e.target.value)}>
                    <option value="">{t('اختر جامعتك', 'Choose your university')}</option>
                    {UNIVERSITY_OPTIONS.map((u) => (
                      <option key={u.value} value={u.value}>
                        {label(u.label)}
                      </option>
                    ))}
                  </select>
                </Q>
                <Q title={t('سنتك الدراسية', 'Your year of study')}>
                  <Choices ar={ar} options={STUDY_YEAR_OPTIONS} value={studyYear} onPick={(v) => setStudyYear(studyYear === v ? null : v)} columns={3} />
                </Q>
                <Q title={t('ميزانيتك الشهرية للسرير أو الغرفة (بالجنيه)', 'Your monthly budget for a bed or room (EGP)')}>
                  <Choices ar={ar} options={BUDGET_OPTIONS} value={budget} onPick={(v) => setBudget(sameValue(budget, v) ? null : v)} columns={2} />
                </Q>
                <Q title={t('تفضّل تسكن في', 'You prefer')}>
                  <Choices ar={ar} options={ROOM_OPTIONS} value={roomPreference} onPick={(v) => setRoomPreference(roomPreference === v ? null : v)} columns={3} />
                </Q>
                <Q title={t('أقصى مسافة تقبلها من الجامعة', 'Furthest you would live from campus')}>
                  <Choices
                    ar={ar}
                    options={DISTANCE_OPTIONS}
                    value={maxDistanceKm}
                    onPick={(v) => setMaxDistanceKm(maxDistanceKm !== undefined && sameValue(maxDistanceKm, v) ? undefined : v)}
                    columns={4}
                  />
                </Q>
                <Q
                  title={t('أهم المرافق بالنسبة لك', 'What matters most to you')}
                  note={t(`اختر حتى ${MAX_AMENITIES}`, `Pick up to ${MAX_AMENITIES}`)}
                >
                  <div className="pref-choices pref-choices--wrap">
                    {AMENITY_OPTIONS.map((o) => {
                      const active = amenities.includes(o.value);
                      const disabled = !active && amenities.length >= MAX_AMENITIES;
                      return (
                        <button
                          key={o.value}
                          type="button"
                          aria-pressed={active}
                          disabled={disabled}
                          className={`pref-choice pref-choice--chip${active ? ' is-active' : ''}`}
                          onClick={() => toggleAmenity(o.value)}
                        >
                          {label(o.label)}
                        </button>
                      );
                    })}
                  </div>
                </Q>
                <Q title={t('مدة السكن', 'How long you need it')}>
                  <Choices ar={ar} options={DURATION_OPTIONS} value={stayDuration} onPick={(v) => setStayDuration(stayDuration === v ? null : v)} columns={3} />
                </Q>
              </>
            )}

            {step === 1 && (
              <>
                <p className="pref-section-note">
                  {t(
                    'هذه الأسئلة لا تظهر لأي أحد. نستخدمها فقط لنعرف مع من سترتاح في السكن.',
                    'Nobody sees these answers. We only use them to work out who you would be comfortable living with.',
                  )}
                </p>
                <Q title={t('مواعيد نومك', 'When you go to sleep')}>
                  <Choices ar={ar} options={SLEEP_OPTIONS} value={lifestyle.sleep} onPick={(v) => setLife('sleep', v)} columns={3} />
                </Q>
                <Q title={t('أين تذاكر', 'Where you study')}>
                  <Choices ar={ar} options={STUDY_OPTIONS} value={lifestyle.study} onPick={(v) => setLife('study', v)} columns={3} />
                </Q>
                <Q title={t('ما مدى احتياجك للهدوء في السكن', 'How much quiet you need at home')}>
                  <Scale ar={ar} value={lifestyle.quiet} onPick={(v) => setLife('quiet', v)} ends={QUIET_SCALE} />
                </Q>
                <Q title={t('ما أهمية النظافة والترتيب بالنسبة لك', 'How important tidiness is to you')}>
                  <Scale ar={ar} value={lifestyle.cleanliness} onPick={(v) => setLife('cleanliness', v)} ends={CLEAN_SCALE} />
                </Q>
                <Q title={t('التدخين', 'Smoking')}>
                  <Choices ar={ar} options={SMOKING_OPTIONS} value={lifestyle.smoking} onPick={(v) => setLife('smoking', v)} columns={1} />
                </Q>
                <Q title={t('كم مرة تستقبل زيارات', 'How often you have visitors')}>
                  <Choices ar={ar} options={GUESTS_OPTIONS} value={lifestyle.guests} onPick={(v) => setLife('guests', v)} columns={3} />
                </Q>
                <Q title={t('كم مرة تطبخ', 'How often you cook')}>
                  <Choices ar={ar} options={COOKING_OPTIONS} value={lifestyle.cooking} onPick={(v) => setLife('cooking', v)} columns={3} />
                </Q>
              </>
            )}

            {step === 2 && (
              <div className="pref-privacy">
                <h2 className="pref-privacy-title">{t('كيف نستخدم إجاباتك', 'How we use your answers')}</h2>
                <ul className="pref-privacy-list">
                  <li>{t('نقترح عليك السكن الأنسب لجامعتك وميزانيتك واحتياجاتك.', 'To suggest housing that fits your university, budget and needs.')}</li>
                  <li>
                    {t(
                      'إذا سمحت بذلك، نحسب نسبة توافقك مع زملاء السكن. يظهر للطرفين رقم النسبة فقط، ولا تظهر إجاباتك لأي أحد.',
                      'If you allow it, to work out how well you would match with roommates. Both sides only ever see a match percentage, never your answers.',
                    )}
                  </li>
                  <li>
                    {t(
                      'نسجّل أيضًا العقارات التي تتصفحها وتحفظها لنحسّن الاقتراحات. لا نبيع هذه البيانات ولا نشاركها.',
                      'We also note the places you browse and save, to improve suggestions. We never sell or share this data.',
                    )}
                  </li>
                  <li>{t('يمكنك تعديل إجاباتك أو حذفها في أي وقت من حسابك.', 'You can change or delete your answers any time from your account.')}</li>
                </ul>

                <label className="pref-toggle">
                  <input type="checkbox" checked={allowMatching} onChange={(e) => setAllowMatching(e.target.checked)} />
                  <span className="pref-toggle-track" aria-hidden="true" />
                  <span className="pref-toggle-text">
                    {t('اسمح بمقارنة إجاباتي مع زملاء السكن المحتملين', 'Compare my answers with possible roommates')}
                  </span>
                </label>

                <p className="pref-summary">
                  {t(`أجبت عن ${answeredCount} من 14 سؤالًا.`, `You answered ${answeredCount} of 14 questions.`)}
                  {answeredCount < 6 && ' ' + t('كلما أجبت أكثر، كانت الاقتراحات أدق.', 'The more you answer, the better the suggestions.')}
                </p>
              </div>
            )}

            {error && (
              <p className="pref-error" role="alert">
                {error}
              </p>
            )}

            <div className="pref-actions">
              {step > 0 ? (
                <button type="button" className="pref-btn pref-btn--ghost" onClick={() => goTo((step - 1) as Step)}>
                  {t('السابق', 'Back')}
                </button>
              ) : (
                <span />
              )}
              {step < 2 ? (
                <button type="button" className="pref-btn pref-btn--primary" onClick={() => goTo((step + 1) as Step)}>
                  {t('التالي', 'Next')}
                </button>
              ) : (
                <button type="button" className="pref-btn pref-btn--primary" onClick={handleSave} disabled={saving}>
                  {saving ? t('جارٍ الحفظ…', 'Saving…') : t('حفظ إجاباتي', 'Save my answers')}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
