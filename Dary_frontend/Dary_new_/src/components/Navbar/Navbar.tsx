import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLocale } from '../../utils/LocaleContext';
import { useAuth } from '../../context/AuthContext';
import { useUnreadNotificationsCount } from '../../hooks/useDashboardQueries';
import logo from '../../assets/branding/dary-logo-gold.png';
import './Navbar.css';

export default function Navbar() {
  const { t, locale, setLocale } = useLocale();
  const { isAuthenticated, isOwner, isAdmin, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Real-time unread notifications count
  const { data: rawUnreadCount } = useUnreadNotificationsCount();
  const unreadCount = isAuthenticated ? (rawUnreadCount ?? 0) : 0;

  // "Dynamic island": at the top of the page the bar is docked to the top edge;
  // once the user scrolls it detaches and morphs into a compact floating pill.
  // A little hysteresis (on at 40px, off at 16px) stops it flickering at the edge.
  const barRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const btnRef = useRef<HTMLAnchorElement>(null);
  const [isIsland, setIsIsland] = useState(false);

  const dashboardPath = isAdmin ? '/admin' : isOwner ? '/owner-dashboard' : '/dashboard';

  useEffect(() => {
    // Cheap enough to run on every scroll event: React skips the render when
    // the value does not change.
    const update = () => {
      const y = window.scrollY ?? document.documentElement.scrollTop ?? 0;
      setIsIsland((prev) => (prev ? y > 16 : y > 40));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const links = [
    { to: '/', label: t.nav_home },
    { to: '/properties', label: t.nav_properties },
    { to: '/about', label: t.nav_about },
  ];

  function toggleLocale() {
    setLocale(locale === 'ar' ? 'en' : 'ar');
  }

  function isActive(path: string) {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  }

  return (
    <header className={`navbar-wrapper${isIsland ? ' is-island' : ''}`}>
      <nav ref={barRef as React.RefObject<HTMLElement>} className="navbar-bar" aria-label="Main Navigation">
        {/* Brand Logo */}
        <div className="navbar-side navbar-brand-wrap">
          <Link to="/" className="navbar-brand" aria-label={t.site_name}>
            <img ref={logoRef} src={logo} alt={t.site_name} className="navbar-logo" />
          </Link>
        </div>

        {/* Centered Navigation Links */}
        <div className="navbar-center">
          <ul className="navbar-links">
            {links.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={
                    'navbar-link' + (isActive(link.to) ? ' navbar-link--active' : '')
                  }
                >
                  <span>{link.label}</span>
                  {isActive(link.to) && <span className="navbar-link-indicator" />}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Language Switcher, Desktop Auth & Mobile Hamburger */}
        <div className="navbar-side navbar-actions">
          <button
            type="button"
            className="navbar-locale-pill"
            onClick={toggleLocale}
            aria-label="Toggle language"
          >
            <svg
              className="navbar-globe-icon"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            <span className="navbar-locale-text">
              {locale === 'ar' ? 'EN' : 'عربي'}
            </span>
            <svg
              className="navbar-locale-chevron"
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          <div className="navbar-auth-divider" aria-hidden="true" />

          {/* Desktop Authentication Actions */}
          <div className="navbar-auth-desktop">
            {isAuthenticated ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Link
                  ref={btnRef as React.RefObject<HTMLAnchorElement>}
                  to={dashboardPath}
                  className="navbar-auth-register"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="14" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                  </svg>
                  <span>{t.nav_dashboard}</span>
                </Link>

                <Link
                  to={`${dashboardPath}/notifications`}
                  title={locale === 'ar' ? (unreadCount > 0 ? `لديك ${unreadCount} إشعار غير مقروء` : 'الإشعارات') : 'Notifications'}
                  style={{
                    position: 'relative',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: unreadCount > 0 ? 'var(--navy-50)' : 'var(--surface-alt)',
                    border: `1px solid ${unreadCount > 0 ? 'var(--navy-100)' : 'var(--navy-100)'}`,
                    color: unreadCount > 0 ? 'var(--navy-900)' : 'var(--ink-muted)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    textDecoration: 'none',
                  }}
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill={unreadCount > 0 ? 'rgba(37,99,235,0.15)' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  {unreadCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '-3px',
                        right: '-3px',
                        minWidth: '17px',
                        height: '17px',
                        padding: '0 3px',
                        borderRadius: '9999px',
                        backgroundColor: 'var(--danger)',
                        color: '#FFFFFF',
                        fontSize: '0.625rem',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px solid #FFFFFF',
                        boxShadow: '0 2px 4px rgba(239, 68, 68, 0.4)',
                        animation: 'dary-pulse-glow 2.5s infinite ease-in-out',
                        lineHeight: 1,
                      }}
                    >
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Link>

                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    window.location.href = '/';
                  }}
                  title={locale === 'ar' ? 'تسجيل الخروج' : 'Logout'}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--surface-alt)',
                    border: '1px solid var(--navy-100)',
                    color: 'var(--danger)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--danger-bg)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--surface-alt)';
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className={
                    'navbar-auth-login' +
                    (isActive('/login') ? ' navbar-auth-login--active' : '')
                  }
                >
                  {t.nav_login}
                </Link>
                <Link
                  ref={btnRef as React.RefObject<HTMLAnchorElement>}
                  to="/register"
                  className="navbar-auth-register"
                >
                  {t.nav_register}
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="navbar-hamburger"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="3" y1="7" x2="21" y2="7" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="17" x2="21" y2="17" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Floating Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="navbar-mobile-card">
          <ul className="navbar-mobile-links">
            {links.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={
                    'navbar-mobile-link' +
                    (isActive(link.to) ? ' navbar-mobile-link--active' : '')
                  }
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Mobile Authentication Actions */}
          <div className="navbar-mobile-auth">
            {isAuthenticated ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', width: '100%' }}>
                <Link
                  to={dashboardPath}
                  className="navbar-mobile-auth-register"
                  onClick={() => setMobileOpen(false)}
                >
                  {t.nav_dashboard}
                </Link>

                <Link
                  to={`${dashboardPath}/notifications`}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    backgroundColor: unreadCount > 0 ? 'var(--navy-50)' : 'var(--surface-alt)',
                    color: unreadCount > 0 ? 'var(--navy-700)' : 'var(--navy-900)',
                    border: `1px solid ${unreadCount > 0 ? 'var(--navy-100)' : 'var(--navy-100)'}`,
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    textDecoration: 'none',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>🔔</span>
                    <span>{locale === 'ar' ? 'الإشعارات والتنبيهات' : 'Notifications'}</span>
                  </span>
                  {unreadCount > 0 && (
                    <span
                      style={{
                        backgroundColor: 'var(--danger)',
                        color: '#FFFFFF',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        padding: '0.15rem 0.55rem',
                        borderRadius: '9999px',
                      }}
                    >
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileOpen(false);
                    await logout();
                    window.location.href = '/';
                  }}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '12px',
                    backgroundColor: 'var(--danger-bg)',
                    color: 'var(--danger)',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  <span>{locale === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className={
                    'navbar-mobile-auth-login' +
                    (isActive('/login') ? ' navbar-mobile-auth-login--active' : '')
                  }
                  onClick={() => setMobileOpen(false)}
                >
                  {t.nav_login}
                </Link>
                <Link
                  to="/register"
                  className="navbar-mobile-auth-register"
                  onClick={() => setMobileOpen(false)}
                >
                  {t.nav_register}
                </Link>
              </>
            )}
          </div>

          <div className="navbar-mobile-footer">
            <button
              type="button"
              className="navbar-mobile-locale"
              onClick={() => {
                toggleLocale();
                setMobileOpen(false);
              }}
            >
              {locale === 'ar' ? 'English' : 'عربي'}
            </button>
          </div>
        </div>
      )}

      {mobileOpen && (
        <div
          className="navbar-mobile-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </header>
  );
}
