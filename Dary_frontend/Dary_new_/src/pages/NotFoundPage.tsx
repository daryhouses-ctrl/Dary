import { Link } from 'react-router-dom';
import { useLocale } from '../utils/LocaleContext';
import './NotFoundPage.css';

export default function NotFoundPage() {
  const { locale } = useLocale();
  const ar = locale === 'ar';

  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <p className="not-found-code">404</p>
        <h1 className="not-found-title">{ar ? 'الصفحة غير موجودة' : 'Page not found'}</h1>
        <p className="not-found-text">
          {ar
            ? 'الرابط اللي فتحته مش موجود أو اتنقل لمكان تاني.'
            : "The link you followed doesn't exist or has moved."}
        </p>
        <div className="not-found-actions">
          <Link to="/" className="not-found-btn not-found-btn-primary">
            {ar ? 'الرجوع للرئيسية' : 'Back to home'}
          </Link>
          <Link to="/properties" className="not-found-btn">
            {ar ? 'تصفح العقارات' : 'Browse properties'}
          </Link>
        </div>
      </div>
    </main>
  );
}
