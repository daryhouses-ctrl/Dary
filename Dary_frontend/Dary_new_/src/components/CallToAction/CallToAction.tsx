import { Link } from 'react-router-dom';
import { useLocale } from '../../utils/LocaleContext';
import { useAuth } from '../../context/AuthContext';
import './CallToAction.css';

export default function CallToAction() {
  const { t, locale } = useLocale();
  const ar = locale === 'ar';
  const { isAuthenticated, isOwner, isAdmin } = useAuth();

  // Secondary action depends on who is looking:
  // guests are invited to list a property, owners go straight to adding one,
  // students and admins only get the browse button.
  const secondary = !isAuthenticated
    ? { to: '/register', label: ar ? 'لديك عقار؟ أضفه' : 'List your property' }
    : isOwner && !isAdmin
    ? { to: '/owner-dashboard/properties/new', label: ar ? 'أضف عقار جديد' : 'Add a property' }
    : null;

  return (
    <section className="cta-section" aria-labelledby="cta-title">
      <div className="container">
        <div className="cta-card">
          {/* Roofline taken from the logo, as a quiet mark */}
          <svg className="cta-roof" viewBox="0 0 120 60" aria-hidden="true">
            <polyline points="4,56 40,20 76,56" />
            <polyline points="44,56 80,20 116,56" />
          </svg>

          <div className="cta-copy">
            <h2 id="cta-title" className="cta-title">
              {ar ? 'ما زلت تبحث عن سكن؟' : 'Still looking for a place?'}
            </h2>
            <p className="cta-desc">
              {ar
                ? 'تصفّح كل العقارات المتاحة، وصفِّها حسب الجامعة والسعر ونوع السكن.'
                : 'Browse every available listing and filter by university, price and room type.'}
            </p>
          </div>

          <div className="cta-actions">
            <Link to="/properties" className="cta-btn cta-btn--primary">
              <span>{t.cta_button}</span>
              <svg className="cta-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
            {secondary && (
              <Link to={secondary.to} className="cta-btn cta-btn--ghost">
                {secondary.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
