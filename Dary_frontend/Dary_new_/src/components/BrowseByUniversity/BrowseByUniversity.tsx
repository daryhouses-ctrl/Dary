import { Link } from 'react-router-dom';
import { useLocale } from '../../utils/LocaleContext';
import { track } from '../../services/tracker';
import PreferencesPrompt from '../PreferencesPrompt/PreferencesPrompt';
import './BrowseByUniversity.css';

// Values must match the university filter options on the properties page.
const UNIVERSITIES = [
  { value: 'جامعة القاهرة', ar: 'جامعة القاهرة', en: 'Cairo University', cityAr: 'الجيزة', cityEn: 'Giza' },
  { value: 'جامعة عين شمس', ar: 'جامعة عين شمس', en: 'Ain Shams University', cityAr: 'القاهرة', cityEn: 'Cairo' },
  { value: 'جامعة الإسكندرية', ar: 'جامعة الإسكندرية', en: 'Alexandria University', cityAr: 'الإسكندرية', cityEn: 'Alexandria' },
  { value: 'جامعة المنصورة', ar: 'جامعة المنصورة', en: 'Mansoura University', cityAr: 'المنصورة', cityEn: 'Mansoura' },
  { value: 'جامعة طنطا', ar: 'جامعة طنطا', en: 'Tanta University', cityAr: 'طنطا', cityEn: 'Tanta' },
  { value: 'جامعة أسيوط', ar: 'جامعة أسيوط', en: 'Assiut University', cityAr: 'أسيوط', cityEn: 'Assiut' },
];

export default function BrowseByUniversity() {
  const { locale } = useLocale();
  const ar = locale === 'ar';

  return (
    <section className="uni-section" aria-labelledby="uni-title">
      <div className="container">
        <div className="uni-head">
          <div>
            <h2 id="uni-title" className="uni-title">
              {ar ? 'ابحث حسب جامعتك' : 'Search by university'}
            </h2>
            <p className="uni-sub">
              {ar ? 'اختر جامعتك لترى السكن القريب منها.' : 'Pick your university to see housing near it.'}
            </p>
          </div>
          <Link to="/properties" className="uni-all">
            {ar ? 'كل العقارات' : 'All properties'}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {ar ? <path d="M19 12H5m6-6-6 6 6 6" /> : <path d="M5 12h14m-6-6 6 6-6 6" />}
            </svg>
          </Link>
        </div>

        <ul className="uni-grid">
          {UNIVERSITIES.map((u) => (
            <li key={u.value}>
              <Link
                to={`/properties?university=${encodeURIComponent(u.value)}`}
                className="uni-tile"
                onClick={() => track('search', { source: 'home_university', metadata: { university: u.value } })}
              >
                <span className="uni-tile-text">
                  <span className="uni-tile-name">{ar ? u.ar : u.en}</span>
                  <span className="uni-tile-city">{ar ? u.cityAr : u.cityEn}</span>
                </span>
                <svg className="uni-tile-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {ar ? <path d="M19 12H5m6-6-6 6 6 6" /> : <path d="M5 12h14m-6-6 6 6-6 6" />}
                </svg>
              </Link>
            </li>
          ))}
        </ul>

        <PreferencesPrompt variant="home" />
      </div>
    </section>
  );
}
