import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocale } from '../utils/LocaleContext';
import { AuthService } from '../services/authService';
import { API_BASE_URL } from '../services/apiClient';
import PhoneInput from '../components/common/PhoneInput';
import { parseAndNormalizePhone } from '../utils/phoneUtils';
import type { CountryCode } from 'libphonenumber-js';
import logo from '../assets/branding/FINAL-LOGO1.png';
import './Auth.css';

export default function RegisterPage() {
  const { t, locale, setLocale } = useLocale();
  const navigate = useNavigate();

  // Role Selection (strictly 'tenant' or 'owner')
  const [role, setRole] = useState<'tenant' | 'owner'>('tenant');
  const [gender, setGender] = useState<'' | 'MALE' | 'FEMALE'>('');

  // Form Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<CountryCode>('EG');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [whatsappCountry, setWhatsappCountry] = useState<CountryCode>('EG');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Status & Errors
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function toggleLocale() {
    setLocale(locale === 'ar' ? 'en' : 'ar');
  }

  // Password rule tests for progressive UX feedback
  const hasMinLength = password.length >= 8 && password.length <= 72;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  // Validation
  function validateForm(): boolean {
    const errors: Record<string, string> = {};

    const cleanFirstName = firstName.trim();
    if (!cleanFirstName || cleanFirstName.length < 2 || cleanFirstName.length > 50) {
      errors.firstName =
        locale === 'ar'
          ? 'الاسم الأول مطلوب (2–50 حرفًا).'
          : 'First name is required (2–50 characters).';
    }

    const cleanLastName = lastName.trim();
    if (!cleanLastName || cleanLastName.length < 2 || cleanLastName.length > 50) {
      errors.lastName =
        locale === 'ar'
          ? 'اسم العائلة مطلوب (2–50 حرفًا).'
          : 'Last name is required (2–50 characters).';
    }

    if (role === 'tenant' && !gender) {
      errors.gender =
        locale === 'ar'
          ? 'اختر طالب أو طالبة، لنعرض لك السكن المناسب.'
          : 'Choose male or female student, so we show you the right housing.';
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (role === 'tenant') {
      if (!cleanEmail || !emailRegex.test(cleanEmail) || cleanEmail.length > 255) {
        errors.email =
          locale === 'ar'
            ? 'يرجى إدخال بريد إلكتروني صحيح (بحد أقصى 255 حرفًا).'
            : 'Please enter a valid email address (max 255 chars).';
      }
    } else if (cleanEmail && (!emailRegex.test(cleanEmail) || cleanEmail.length > 255)) {
      errors.email =
        locale === 'ar'
          ? 'يرجى إدخال بريد إلكتروني صحيح (بحد أقصى 255 حرفًا).'
          : 'Please enter a valid email address (max 255 chars).';
    }

    const phoneNorm = parseAndNormalizePhone(phone, phoneCountry);
    if (!phone.trim()) {
      errors.phone = locale === 'ar' ? 'رقم الهاتف مطلوب.' : 'Phone number is required.';
    } else if (!phoneNorm.isValid) {
      errors.phone =
        locale === 'ar'
          ? `رقم الهاتف غير صحيح وفقاً لكود الدولة المختارة (+${phoneNorm.callingCode}).`
          : `Invalid phone number for the selected country (+${phoneNorm.callingCode}).`;
    }

    if (whatsappPhone.trim()) {
      const whatsappNorm = parseAndNormalizePhone(whatsappPhone, whatsappCountry);
      if (!whatsappNorm.isValid) {
        errors.whatsappPhone =
          locale === 'ar'
            ? `رقم الواتساب غير صحيح وفقاً لكود الدولة المختارة (+${whatsappNorm.callingCode}).`
            : `Invalid WhatsApp number for the selected country (+${whatsappNorm.callingCode}).`;
      }
    }

    if (!password) {
      errors.password = locale === 'ar' ? 'كلمة المرور مطلوبة.' : 'Password is required.';
    } else if (!hasMinLength || !hasUpper || !hasLower || !hasNumber || !hasSpecial) {
      errors.password =
        locale === 'ar'
          ? 'يرجى استيفاء شروط كلمة المرور الموضحة أدناه.'
          : 'Please satisfy all password criteria below.';
    }

    if (confirmPassword !== password) {
      errors.confirmPassword =
        locale === 'ar' ? 'كلمتا المرور غير متطابقتين.' : 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isLoading) return;
    setErrorMsg(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const phoneNorm = parseAndNormalizePhone(phone, phoneCountry);
      const whatsappNorm = whatsappPhone.trim()
        ? parseAndNormalizePhone(whatsappPhone, whatsappCountry)
        : null;

      const normalizedPhone = phoneNorm.e164 || phone.trim();
      const normalizedWhatsapp = whatsappNorm?.e164 || (whatsappPhone.trim() ? whatsappPhone.trim() : undefined);

      // POST /auth/register with standard E.164 phone numbers
      const res = await AuthService.register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: cleanEmail || undefined,
        password,
        phone: normalizedPhone,
        whatsappPhone: normalizedWhatsapp,
        roles: role, // 'tenant' or 'owner' only
        gender: role === 'tenant' && gender ? gender : undefined,
      });

      const registeredUser = res?.data?.user || res?.user;
      const isAlreadyVerified = registeredUser?.isVerified === true;

      // If owner registered without an email (or account is already verified), redirect to login
      if (!cleanEmail || isAlreadyVerified) {
        navigate('/login', {
          state: {
            email: cleanEmail || normalizedPhone,
            phone: normalizedPhone,
            message:
              locale === 'ar'
                ? 'تم إنشاء حسابك بنجاح! يمكنك الآن تسجيل الدخول.'
                : 'Your account has been created successfully! You can now sign in.',
          },
          replace: true,
        });
        return;
      }

      // Redirect to OTP verification screen when email verification is needed
      navigate('/verify-otp', {
        state: { email: cleanEmail },
        replace: true,
      });
    } catch (err: any) {
      console.error('[RegisterPage] Registration error:', err);

      const errData = err?.data;
      if (errData?.errors && typeof errData.errors === 'object') {
        const mapped: Record<string, string> = {};
        for (const [key, val] of Object.entries(errData.errors)) {
          mapped[key] = Array.isArray(val) ? val.join(', ') : String(val);
        }
        setFieldErrors(mapped);
      }

      const errMsg = (err?.message || '').toLowerCase();
      const errCode = (err?.code || '').toLowerCase();

      if (
        errMsg.includes('failed to fetch') ||
        errMsg.includes('network') ||
        errCode === 'network_error'
      ) {
        setErrorMsg(
          locale === 'ar'
            ? 'تعذر الاتصال بالخادم. يرجى التأكد من تشغيل خادم الباك إند (Backend) على المنفذ 8003.'
            : 'Could not connect to the server. Please ensure the backend server is running on port 8003.'
        );
        return;
      }

      setErrorMsg(
        err?.message ||
          (locale === 'ar'
            ? 'فشل إنشاء الحساب. يرجى التحقق من البيانات المدخلة والمحاولة مجددًا.'
            : 'Registration failed. Please review your input and try again.')
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="auth-page-root">
      {/* Background Photography Layer with subtle cinematic movement */}
      <div className="auth-bg-layer" aria-hidden="true" />

      <div className="auth-shell">
        {/* Top Navigation Bar: Back Link | Center Logo | Language Toggle */}
        <header className="auth-top-nav">
          <div className="auth-nav-start">
            <Link to="/" className="auth-back-link">
              <span className="auth-back-arrow">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ transform: locale === 'ar' ? 'scaleX(-1)' : 'none' }}
                >
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
              </span>
              <span>{locale === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}</span>
            </Link>
          </div>

          <div className="auth-nav-center">
            <Link to="/" className="auth-brand-logo-wrap" aria-label={t.site_name}>
              <img src={logo} alt={t.site_name} className="auth-brand-logo" />
            </Link>
          </div>

          <div className="auth-nav-end">
            <button
              type="button"
              className="auth-locale-btn"
              onClick={toggleLocale}
              aria-label="Toggle language"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <span>{locale === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
          </div>
        </header>

        {/* Centered Form Area with Stagger Animation */}
        <main className="auth-content-wrap">
          <div className="auth-form-header auth-stagger-item">
            <div className="auth-eyebrow-wrap">
              <span className="auth-eyebrow-accent" aria-hidden="true" />
              <span className="auth-eyebrow">
                {locale === 'ar' ? 'ابدأ رحلتك مع داري' : 'Start your journey with DARY'}
              </span>
            </div>
            <h1 className="auth-title">
              {locale === 'ar' ? 'إنشاء حساب' : 'Create account'}
            </h1>
            <p className="auth-subtitle">
              {locale === 'ar'
                ? 'أنشئ حسابك لاستكشاف السكن المناسب لك بسهولة والتواصل مباشرة.'
                : 'Create your account to easily explore student housing and connect directly.'}
            </p>
          </div>

          {/* Error Notice */}
          {errorMsg && (
            <div className="auth-alert-error" role="alert">
              <span>{errorMsg}</span>
            </div>
          )}

          <form className="auth-form auth-stagger-item" onSubmit={handleSubmit} noValidate>
            {/* Role Selector: Student/Tenant vs Property Owner */}
            <div className="auth-field-group">
              <label className="auth-label">
                {locale === 'ar' ? 'نوع الحساب' : 'Account type'}
              </label>
              <div className="auth-role-selector-grid">
                <button
                  type="button"
                  onClick={() => setRole('tenant')}
                  className={`auth-role-card ${role === 'tenant' ? 'auth-role-card--active' : ''}`}
                >
                  <span className="auth-role-card-icon">🎓</span>
                  <span>{locale === 'ar' ? 'طالب / مستأجر' : 'Student / Tenant'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRole('owner');
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next.email;
                        return next;
                      });
                    }
                  }}
                  className={`auth-role-card ${role === 'owner' ? 'auth-role-card--active' : ''}`}
                >
                  <span className="auth-role-card-icon">🔑</span>
                  <span>{locale === 'ar' ? 'مالك عقار' : 'Property Owner'}</span>
                </button>
              </div>
            </div>

            {/* Students: male / female — housing in Egypt is split by gender */}
            {role === 'tenant' && (
              <div className="auth-field-group">
                <span className="auth-label" id="reg-gender-label">
                  {locale === 'ar' ? 'أنت' : 'You are'}
                </span>
                <div
                  className="auth-role-selector-grid"
                  role="radiogroup"
                  aria-labelledby="reg-gender-label"
                  style={{ gridTemplateColumns: '1fr 1fr' }}
                >
                  {([
                    ['MALE', locale === 'ar' ? 'طالب' : 'Male student'],
                    ['FEMALE', locale === 'ar' ? 'طالبة' : 'Female student'],
                  ] as const).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={gender === value}
                      onClick={() => {
                        setGender(value);
                        if (fieldErrors.gender) {
                          setFieldErrors((prev) => {
                            const next = { ...prev };
                            delete next.gender;
                            return next;
                          });
                        }
                      }}
                      className={`auth-role-card ${gender === value ? 'auth-role-card--active' : ''}`}
                    >
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
                {fieldErrors.gender && <span className="auth-field-error">{fieldErrors.gender}</span>}
              </div>
            )}

            {/* First Name & Last Name (Side by side on desktop) */}
            <div className="auth-grid-2col">
              <div className="auth-field-group">
                <label htmlFor="reg-first-name" className="auth-label">
                  {t.auth_first_name_label}
                </label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    id="reg-first-name"
                    type="text"
                    className="auth-input"
                    placeholder={t.auth_first_name_placeholder}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    autoComplete="given-name"
                    required
                  />
                </div>
                {fieldErrors.firstName && (
                  <span className="auth-field-error">{fieldErrors.firstName}</span>
                )}
              </div>

              <div className="auth-field-group">
                <label htmlFor="reg-last-name" className="auth-label">
                  {t.auth_last_name_label}
                </label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    id="reg-last-name"
                    type="text"
                    className="auth-input"
                    placeholder={t.auth_last_name_placeholder}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    autoComplete="family-name"
                    required
                  />
                </div>
                {fieldErrors.lastName && (
                  <span className="auth-field-error">{fieldErrors.lastName}</span>
                )}
              </div>
            </div>

            {/* Email Field */}
            <div className="auth-field-group">
              <label htmlFor="reg-email" className="auth-label">
                {t.auth_email_label}
                {role === 'owner' && (
                  <span style={{ fontWeight: 500, color: 'var(--ink-muted)', marginInlineStart: '0.35rem' }}>
                    {locale === 'ar' ? '(اختياري)' : '(Optional)'}
                  </span>
                )}
              </label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  id="reg-email"
                  type="email"
                  className="auth-input"
                  placeholder={t.auth_email_placeholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required={role !== 'owner'}
                />
              </div>
              {role === 'owner' && (
                <span className="auth-field-hint">
                  {locale === 'ar'
                    ? 'البريد الإلكتروني اختياري لمالك العقار — يمكنك التسجيل بدونه.'
                    : 'Email is optional for property owners — you can register without it.'}
                </span>
              )}
              {fieldErrors.email && (
                <span className="auth-field-error">{fieldErrors.email}</span>
              )}
            </div>

            {/* Phone Number Field */}
            <div className="auth-field-group">
              <label htmlFor="reg-phone" className="auth-label">
                {t.auth_phone_label}
              </label>
              <PhoneInput
                id="reg-phone"
                name="phone"
                value={phone}
                onChange={(val, res) => {
                  setPhone(val);
                  if (res.country && res.country !== phoneCountry) {
                    setPhoneCountry(res.country);
                  }
                  if (fieldErrors.phone) {
                    setFieldErrors((prev) => {
                      const next = { ...prev };
                      delete next.phone;
                      return next;
                    });
                  }
                }}
                selectedCountry={phoneCountry}
                onCountryChange={setPhoneCountry}
                error={fieldErrors.phone}
                hint={locale === 'ar' ? 'اختر الدولة واكتب رقمك بصيغته المحلية أو الدولية' : 'Select country and enter your local or international number'}
                locale={locale}
                required
              />
            </div>

            {/* WhatsApp Field (Optional) */}
            <div className="auth-field-group">
              <label htmlFor="reg-whatsapp" className="auth-label">
                {t.auth_whatsapp_label}
                <span style={{ fontWeight: 500, color: 'var(--ink-muted)', marginInlineStart: '0.35rem' }}>
                  {locale === 'ar' ? '(اختياري)' : '(Optional)'}
                </span>
              </label>
              <PhoneInput
                id="reg-whatsapp"
                name="whatsappPhone"
                value={whatsappPhone}
                onChange={(val, res) => {
                  setWhatsappPhone(val);
                  if (res.country && res.country !== whatsappCountry) {
                    setWhatsappCountry(res.country);
                  }
                  if (fieldErrors.whatsappPhone) {
                    setFieldErrors((prev) => {
                      const next = { ...prev };
                      delete next.whatsappPhone;
                      return next;
                    });
                  }
                }}
                selectedCountry={whatsappCountry}
                onCountryChange={setWhatsappCountry}
                error={fieldErrors.whatsappPhone}
                locale={locale}
              />
            </div>

            {/* Password & Confirm Password (Side by side on desktop) */}
            <div className="auth-grid-2col">
              <div className="auth-field-group">
                <label htmlFor="reg-password" className="auth-label">
                  {t.auth_password_label}
                </label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className="auth-input"
                    placeholder={t.auth_password_placeholder}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <span className="auth-field-error">{fieldErrors.password}</span>
                )}
              </div>

              <div className="auth-field-group">
                <label htmlFor="reg-confirm-password" className="auth-label">
                  {t.auth_confirm_password_label}
                </label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="reg-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="auth-input"
                    placeholder={t.auth_confirm_password_placeholder}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <span className="auth-field-error">{fieldErrors.confirmPassword}</span>
                )}
              </div>
            </div>

            {/* Progressive Password Checklist */}
            <div className="auth-password-checklist">
              <span className={`auth-rule-item ${hasMinLength ? 'auth-rule-item--valid' : ''}`}>
                <span className="auth-rule-icon">{hasMinLength ? '✓' : '○'}</span>
                <span>{locale === 'ar' ? '8–72 حرفًا' : '8–72 chars'}</span>
              </span>
              <span className={`auth-rule-item ${hasUpper ? 'auth-rule-item--valid' : ''}`}>
                <span className="auth-rule-icon">{hasUpper ? '✓' : '○'}</span>
                <span>{locale === 'ar' ? 'حرف كبير (A-Z)' : 'Uppercase'}</span>
              </span>
              <span className={`auth-rule-item ${hasLower ? 'auth-rule-item--valid' : ''}`}>
                <span className="auth-rule-icon">{hasLower ? '✓' : '○'}</span>
                <span>{locale === 'ar' ? 'حرف صغير (a-z)' : 'Lowercase'}</span>
              </span>
              <span className={`auth-rule-item ${hasNumber ? 'auth-rule-item--valid' : ''}`}>
                <span className="auth-rule-icon">{hasNumber ? '✓' : '○'}</span>
                <span>{locale === 'ar' ? 'رقم (0-9)' : 'Number'}</span>
              </span>
              <span className={`auth-rule-item ${hasSpecial ? 'auth-rule-item--valid' : ''}`}>
                <span className="auth-rule-icon">{hasSpecial ? '✓' : '○'}</span>
                <span>{locale === 'ar' ? 'رمز خاص (!@#$)' : 'Special char'}</span>
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isLoading}
              style={{ marginTop: '0.75rem' }}
            >
              {isLoading ? (
                <>
                  <svg className="auth-btn-spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                    <path d="M12 2a10 10 0 0 1 10 10" />
                  </svg>
                  <span>{locale === 'ar' ? 'جاري إنشاء الحساب...' : 'Creating account...'}</span>
                </>
              ) : (
                <span>{locale === 'ar' ? 'إنشاء حساب' : 'Create account'}</span>
              )}
            </button>

            {/* Google Sign In Divider & Button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1rem 0' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--navy-100)' }} />
              <span style={{ fontSize: '0.8rem', color: 'var(--line-strong)', fontWeight: 600 }}>{locale === 'ar' ? 'أو' : 'OR'}</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--navy-100)' }} />
            </div>

            <a
              href={`${API_BASE_URL}/auth/google`}
              onClick={() => {
                try {
                  localStorage.removeItem('dary_logged_out');
                } catch {}
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                border: '1px solid var(--navy-100)',
                backgroundColor: '#FFFFFF',
                color: 'var(--navy-900)',
                fontSize: '0.9rem',
                fontWeight: 700,
                textDecoration: 'none',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                boxSizing: 'border-box',
                transition: 'all 0.2s ease',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>{locale === 'ar' ? 'التسجيل باستخدام Google' : 'Sign up with Google'}</span>
            </a>
          </form>

          {/* Switch Prompt */}
          <div className="auth-switch-prompt auth-stagger-item">
            <span>{t.auth_have_account}</span>
            <Link to="/login" className="auth-switch-link">
              {t.auth_login_link}
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
