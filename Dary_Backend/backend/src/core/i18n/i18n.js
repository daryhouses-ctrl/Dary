import i18next from "i18next";
import middleware from "i18next-http-middleware";
import { createRequire } from "module";

// Load every translation file synchronously with literal require() calls.
// - Literal paths let Vercel's bundler see and ship the JSON files (the old
//   fs-backend built the path at runtime, so the files were missing in production).
// - Synchronous resources mean translations are ready before the first request.
const require = createRequire(import.meta.url);

const resources = {
  en: {
    auth: require("../../locales/en/auth.json"),
    booking: require("../../locales/en/booking.json"),
    contract: require("../../locales/en/contract.json"),
    dashboard: require("../../locales/en/dashboard.json"),
    favorite: require("../../locales/en/favorite.json"),
    notification: require("../../locales/en/notification.json"),
    permission: require("../../locales/en/permission.json"),
    profile: require("../../locales/en/profile.json"),
    property: require("../../locales/en/property.json"),
    report: require("../../locales/en/report.json"),
    review: require("../../locales/en/review.json"),
    role: require("../../locales/en/role.json"),
    savedSearch: require("../../locales/en/savedSearch.json"),
    supportticket: require("../../locales/en/supportticket.json"),
  },
  ar: {
    auth: require("../../locales/ar/auth.json"),
    booking: require("../../locales/ar/booking.json"),
    contract: require("../../locales/ar/contract.json"),
    dashboard: require("../../locales/ar/dashboard.json"),
    favorite: require("../../locales/ar/favorite.json"),
    notification: require("../../locales/ar/notification.json"),
    permission: require("../../locales/ar/permission.json"),
    profile: require("../../locales/ar/profile.json"),
    property: require("../../locales/ar/property.json"),
    report: require("../../locales/ar/report.json"),
    review: require("../../locales/ar/review.json"),
    role: require("../../locales/ar/role.json"),
    savedSearch: require("../../locales/ar/savedSearch.json"),
    supportticket: require("../../locales/ar/supportticket.json"),
  },
};

const namespaces = Object.keys(resources.en);

i18next.use(middleware.LanguageDetector).init({
  resources,
  initAsync: false,
  fallbackLng: "en",
  supportedLngs: ["en", "ar"],
  nonExplicitSupportedLngs: true,
  ns: namespaces,
  defaultNS: "auth",
  // Keys are written as "property.notFound" (the namespace file contains a matching
  // top-level object), so look the key up in every namespace, not only "auth".
  fallbackNS: namespaces,
  interpolation: { escapeValue: false },
  detection: {
    order: ["header"], // read from Accept-Language
    caches: false,
  },
});

export default i18next;
export const i18nextMiddleware = middleware.handle(i18next);
