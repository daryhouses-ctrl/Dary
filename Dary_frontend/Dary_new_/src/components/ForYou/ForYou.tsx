import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLocale } from '../../utils/LocaleContext';
import PropertyCard from '../PropertyCard/PropertyCard';
import { RecommendationService, REASON_LABELS } from '../../services/recommendationService';
import type { RecommendationResult } from '../../services/recommendationService';
import { track } from '../../services/tracker';
import './ForYou.css';

/**
 * "مقترح لك" — listings ranked for the signed-in student.
 * Renders nothing for guests, owners and admins, or when there is nothing to show.
 */
export default function ForYou({ variant = 'home', limit = 3 }: { variant?: 'home' | 'dashboard'; limit?: number }) {
  const { isAuthenticated, isLoading, isTenant } = useAuth();
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [failed, setFailed] = useState(false);
  const trackedRef = useRef(false);

  const eligible = !isLoading && isAuthenticated && isTenant;

  useEffect(() => {
    if (!eligible) return;
    let alive = true;
    RecommendationService.getForMe(limit)
      .then((r) => alive && setResult(r))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [eligible, limit]);

  useEffect(() => {
    if (!result || trackedRef.current || !result.items.length) return;
    trackedRef.current = true;
    track('recommendation_impression', {
      source: variant === 'home' ? 'home_for_you' : 'dashboard_for_you',
      metadata: {
        personalised: result.personalised,
        items: result.items.map((i, position) => ({ id: i.property.id, score: i.score, position })),
      },
    });
  }, [result, variant]);

  if (!eligible || failed || !result) return null;

  const { personalised, basis } = result;

  // Nothing near the student's university right now: say so plainly instead of
  // suggesting places next to a different campus.
  if (!result.items.length) {
    if (!basis.university) return null;
    return (
      <section className={`fy-section fy-section--${variant}`} aria-labelledby={`fy-title-${variant}`}>
        <div className={variant === 'home' ? 'container' : undefined}>
          <div className="fy-empty">
            <h2 id={`fy-title-${variant}`} className="fy-title">
              {ar ? 'مقترح لك' : 'For you'}
            </h2>
            <p className="fy-sub">
              {ar
                ? `لا يوجد سكن متاح الآن يناسبك قرب ${basis.university}. سنعرضه هنا أول ما يتوفر.`
                : `Nothing that fits you is available near ${basis.university} right now. It will show up here as soon as it is.`}
            </p>
            <div className="fy-links">
              <Link to="/preferences" className="fy-link">
                {ar ? 'تعديل تفضيلاتي' : 'Edit my preferences'}
              </Link>
              <Link to={`/properties?university=${encodeURIComponent(basis.university)}`} className="fy-link">
                {ar ? 'كل السكن قرب جامعتي' : 'All housing near my university'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }
  const subtitle = !personalised
    ? ar
      ? 'الأكثر مشاهدة الآن. أجب عن أسئلة قصيرة لتصبح الاقتراحات على مقاسك.'
      : 'Popular right now. Answer a few questions to make these yours.'
    : basis.preferences && basis.behaviour
    ? ar
      ? 'مرتبة حسب إجاباتك والعقارات التي تتصفحها.'
      : 'Ranked by your answers and what you have been viewing.'
    : basis.preferences
    ? ar
      ? 'مرتبة حسب جامعتك وميزانيتك وما تفضّله.'
      : 'Ranked by your university, budget and preferences.'
    : ar
    ? 'مرتبة حسب العقارات التي تتصفحها.'
    : 'Ranked by what you have been viewing.';

  const source = variant === 'home' ? 'home_for_you' : 'dashboard_for_you';

  return (
    <section className={`fy-section fy-section--${variant}`} aria-labelledby={`fy-title-${variant}`}>
      <div className={variant === 'home' ? 'container' : undefined}>
        <div className="fy-head">
          <div>
            <h2 id={`fy-title-${variant}`} className="fy-title">
              {ar ? 'مقترح لك' : 'For you'}
            </h2>
            <p className="fy-sub">{subtitle}</p>
          </div>
          <div className="fy-links">
            {!basis.preferences && (
              <Link to="/preferences" className="fy-link">
                {ar ? 'حسّن الاقتراحات' : 'Improve suggestions'}
              </Link>
            )}
            <Link to="/properties?sort=recommended" className="fy-link">
              {ar ? 'كل العقارات مرتبة لك' : 'All listings, ranked for you'}
            </Link>
          </div>
        </div>

        <ul className="fy-grid">
          {result.items.map((item, position) => (
            <li key={item.property.id} className="fy-item">
              <PropertyCard property={item.property} source={source} position={position} />
              {item.reasons.length > 0 && (
                <div className="fy-why">
                  {personalised && (
                    <span className="fy-match">
                      {ar ? `تطابق ${item.score}%` : `${item.score}% match`}
                    </span>
                  )}
                  <ul className="fy-reasons">
                    {item.reasons.slice(0, 3).map((r) => (
                      <li key={r}>{ar ? REASON_LABELS[r]?.ar : REASON_LABELS[r]?.en}</li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
