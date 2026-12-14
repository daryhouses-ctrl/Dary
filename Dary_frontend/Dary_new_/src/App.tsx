import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LocaleContext } from './utils/LocaleContext';
import { translations, getDirection } from './utils/i18n';
import type { Locale } from './utils/i18n';
import { AuthProvider } from './context/AuthContext';
import { QueryClientProvider, defaultQueryClient } from './lib/queryClient';
import TenantRoute from './components/auth/TenantRoute';
import DashboardLayout from './components/dashboard/DashboardLayout';
import OwnerRoute from './components/auth/OwnerRoute';
import OwnerDashboardLayout from './components/ownerDashboard/OwnerDashboardLayout';
import AdminRoute from './components/auth/AdminRoute';
import AdminModuleGuard from './components/auth/AdminModuleGuard';
import AdminDashboardLayout from './components/adminDashboard/AdminDashboardLayout';
import SuperAdminGuard from './components/auth/SuperAdminGuard';
import Layout from './components/Layout/Layout';
import HomePage from './pages/HomePage';
import PropertiesPage from './pages/PropertiesPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import ScrollToTop from './components/common/ScrollToTop';
const PreferencesPage = lazy(() => import('./pages/PreferencesPage'));

// Heavy pages are loaded on demand so the public site does not ship every dashboard upfront
const DashboardOverviewPage = lazy(() => import('./pages/dashboard/DashboardOverviewPage'));
const RentalsPage = lazy(() => import('./pages/dashboard/RentalsPage'));
const FavoritesPage = lazy(() => import('./pages/dashboard/FavoritesPage'));
const RecentlyViewedPage = lazy(() => import('./pages/dashboard/RecentlyViewedPage'));
const SavedSearchesPage = lazy(() => import('./pages/dashboard/SavedSearchesPage'));
const NotificationsPage = lazy(() => import('./pages/dashboard/NotificationsPage'));
const SupportTicketsPage = lazy(() => import('./pages/dashboard/SupportTicketsPage'));
const ProfilePage = lazy(() => import('./pages/dashboard/ProfilePage'));
const DevDashboardPreview = lazy(() => import('./components/dashboard/DevDashboardPreview'));
const OwnerOverviewPage = lazy(() => import('./pages/ownerDashboard/OwnerOverviewPage'));
const OwnerPropertiesPage = lazy(() => import('./pages/ownerDashboard/OwnerPropertiesPage'));
const OwnerBookingsPage = lazy(() => import('./pages/ownerDashboard/OwnerBookingsPage'));
const OwnerRevenuePage = lazy(() => import('./pages/ownerDashboard/OwnerRevenuePage'));
const OwnerCalendarPage = lazy(() => import('./pages/ownerDashboard/OwnerCalendarPage'));
const OwnerProfilePage = lazy(() => import('./pages/ownerDashboard/OwnerProfilePage'));
const AddPropertyPage = lazy(() => import('./pages/ownerDashboard/AddPropertyPage'));
const EditPropertyPage = lazy(() => import('./pages/ownerDashboard/EditPropertyPage'));
const OwnerExplorePropertiesPage = lazy(() => import('./pages/ownerDashboard/OwnerExplorePropertiesPage'));
const OwnerMyRentalsPage = lazy(() => import('./pages/ownerDashboard/OwnerMyRentalsPage'));
const DevOwnerDashboardPreview = lazy(() => import('./components/ownerDashboard/DevOwnerDashboardPreview'));
const AdminOverviewPage = lazy(() => import('./pages/adminDashboard/AdminOverviewPage'));
const AdminUsersPage = lazy(() => import('./pages/adminDashboard/AdminUsersPage'));
const AdminPropertiesPage = lazy(() => import('./pages/adminDashboard/AdminPropertiesPage'));
const AdminBookingsPage = lazy(() => import('./pages/adminDashboard/AdminBookingsPage'));
const AdminReportsPage = lazy(() => import('./pages/adminDashboard/AdminReportsPage'));
const AdminSupportTicketsPage = lazy(() => import('./pages/adminDashboard/AdminSupportTicketsPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/adminDashboard/AdminAnalyticsPage'));
const AdminCalendarPage = lazy(() => import('./pages/adminDashboard/AdminCalendarPage'));
const AdminReviewsPage = lazy(() => import('./pages/adminDashboard/AdminReviewsPage'));
const AdminProfilePage = lazy(() => import('./pages/adminDashboard/AdminProfilePage'));
const AdminRolesPermissionsPage = lazy(() => import('./pages/adminDashboard/AdminRolesPermissionsPage'));
const DevAdminDashboardPreview = lazy(() => import('./components/adminDashboard/DevAdminDashboardPreview'));
const PropertyDetailsPage = lazy(() => import('./pages/PropertyDetailsPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const VerifyOtpPage = lazy(() => import('./pages/VerifyOtpPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));

export default function App() {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem('dary-locale');
      return saved === 'en' || saved === 'ar' ? saved : 'ar';
    } catch {
      return 'ar';
    }
  });
  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem('dary-locale', next);
    } catch {
      // storage unavailable (private mode) — language just won't persist
    }
  };
  const direction = getDirection(locale);
  const t = translations[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = direction;
    document.title = locale === 'ar' ? 'داري — سكن طلابي' : 'Dary — Student Housing';
  }, [locale, direction]);

  return (
    <QueryClientProvider client={defaultQueryClient}>
      <LocaleContext.Provider value={{ locale, setLocale, t, direction }}>
        <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<div className="route-loading" aria-busy="true" />}>
          <Routes>
            {/* Standalone full-viewport Authentication routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-otp" element={<VerifyOtpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:userId/:resetToken" element={<ResetPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Protected Production Tenant Dashboard routes */}
            <Route
              path="/dashboard"
              element={
                <TenantRoute>
                  <DashboardLayout />
                </TenantRoute>
              }
            >
              <Route index element={<DashboardOverviewPage />} />
              <Route path="rentals" element={<RentalsPage />} />
              <Route path="favorites" element={<FavoritesPage />} />
              <Route path="recently-viewed" element={<RecentlyViewedPage />} />
              <Route path="saved-searches" element={<SavedSearchesPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="support" element={<SupportTicketsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Development-Only Preview Route (Never active in production) */}
            {import.meta.env.DEV && (
              <Route path="/dashboard-preview" element={<DevDashboardPreview />}>
                <Route index element={<DashboardOverviewPage />} />
                <Route path="rentals" element={<RentalsPage />} />
                <Route path="favorites" element={<FavoritesPage />} />
                <Route path="recently-viewed" element={<RecentlyViewedPage />} />
                <Route path="saved-searches" element={<SavedSearchesPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="support" element={<SupportTicketsPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>
            )}

            {/* Protected Production Owner Dashboard routes */}
            <Route
              path="/owner-dashboard"
              element={
                <OwnerRoute>
                  <OwnerDashboardLayout />
                </OwnerRoute>
              }
            >
              <Route index element={<OwnerOverviewPage />} />
              <Route path="explore" element={<OwnerExplorePropertiesPage />} />
              <Route path="properties" element={<OwnerPropertiesPage />} />
              <Route path="properties/new" element={<AddPropertyPage />} />
              <Route path="properties/:id/edit" element={<EditPropertyPage />} />
              <Route path="add-property" element={<AddPropertyPage />} />
              <Route path="bookings" element={<OwnerBookingsPage />} />
              <Route path="my-rentals" element={<OwnerMyRentalsPage />} />
              <Route path="my-bookings" element={<OwnerMyRentalsPage />} />
              <Route path="revenue" element={<OwnerRevenuePage />} />
              <Route path="calendar" element={<OwnerCalendarPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="profile" element={<OwnerProfilePage />} />
            </Route>

            {/* Development-Only Owner Preview Route */}
            {import.meta.env.DEV && (
              <Route path="/owner-dashboard-preview" element={<DevOwnerDashboardPreview />}>
                <Route index element={<OwnerOverviewPage />} />
                <Route path="explore" element={<OwnerExplorePropertiesPage />} />
                <Route path="properties" element={<OwnerPropertiesPage />} />
                <Route path="properties/new" element={<AddPropertyPage />} />
                <Route path="properties/:id/edit" element={<EditPropertyPage />} />
                <Route path="add-property" element={<AddPropertyPage />} />
                <Route path="bookings" element={<OwnerBookingsPage />} />
                <Route path="my-rentals" element={<OwnerMyRentalsPage />} />
                <Route path="my-bookings" element={<OwnerMyRentalsPage />} />
                <Route path="revenue" element={<OwnerRevenuePage />} />
                <Route path="calendar" element={<OwnerCalendarPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<OwnerProfilePage />} />
              </Route>
            )}

            {/* Protected Production Admin Dashboard routes */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboardLayout />
                </AdminRoute>
              }
            >
              <Route index element={<AdminOverviewPage />} />
              <Route path="users" element={<AdminModuleGuard module="users"><AdminUsersPage /></AdminModuleGuard>} />
              <Route path="roles" element={<SuperAdminGuard><AdminRolesPermissionsPage /></SuperAdminGuard>} />
              <Route path="roles-permissions" element={<SuperAdminGuard><AdminRolesPermissionsPage /></SuperAdminGuard>} />
              <Route path="properties" element={<AdminModuleGuard module="properties"><AdminPropertiesPage /></AdminModuleGuard>} />
              <Route path="bookings" element={<AdminModuleGuard module="bookings"><AdminBookingsPage /></AdminModuleGuard>} />
              <Route path="reports" element={<AdminModuleGuard module="reports"><AdminReportsPage /></AdminModuleGuard>} />
              <Route path="tickets" element={<AdminModuleGuard module="tickets"><AdminSupportTicketsPage /></AdminModuleGuard>} />
              <Route path="support" element={<AdminModuleGuard module="tickets"><AdminSupportTicketsPage /></AdminModuleGuard>} />
              <Route path="reviews" element={<AdminModuleGuard module="reviews"><AdminReviewsPage /></AdminModuleGuard>} />
              <Route path="analytics" element={<AdminModuleGuard module="analytics"><AdminAnalyticsPage /></AdminModuleGuard>} />
              <Route path="calendar" element={<AdminModuleGuard module="calendar"><AdminCalendarPage /></AdminModuleGuard>} />
              <Route path="notifications" element={<AdminModuleGuard module="notifications"><NotificationsPage /></AdminModuleGuard>} />
              <Route path="profile" element={<AdminModuleGuard module="profile"><AdminProfilePage /></AdminModuleGuard>} />
            </Route>

            {/* Development-Only Admin Preview Route */}
            {import.meta.env.DEV && (
              <Route path="/admin-preview" element={<DevAdminDashboardPreview />}>
                <Route index element={<AdminOverviewPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="roles" element={<AdminRolesPermissionsPage />} />
                <Route path="roles-permissions" element={<AdminRolesPermissionsPage />} />
                <Route path="properties" element={<AdminPropertiesPage />} />
                <Route path="bookings" element={<AdminBookingsPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="tickets" element={<AdminSupportTicketsPage />} />
                <Route path="support" element={<AdminSupportTicketsPage />} />
                <Route path="reviews" element={<AdminReviewsPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="calendar" element={<AdminCalendarPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<AdminProfilePage />} />
              </Route>
            )}

            {/* Core app routes wrapped in Navbar & Footer Layout */}
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/properties" element={<PropertiesPage />} />
              <Route path="/properties/:id" element={<PropertyDetailsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route
                path="/preferences"
                element={
                  <TenantRoute>
                    <PreferencesPage />
                  </TenantRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
          </Suspense>
        </BrowserRouter>
        </AuthProvider>
      </LocaleContext.Provider>
    </QueryClientProvider>
  );
}
