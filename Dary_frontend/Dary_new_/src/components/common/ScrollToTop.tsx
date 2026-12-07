import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Opens every newly visited page at the top.
 * - Back/forward (POP) is left alone so the browser can restore the old position.
 * - Links to an anchor (#section) are left alone so they can jump to it.
 * - Changing only the query string (e.g. filters on /properties) keeps the position.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();

  useLayoutEffect(() => {
    if (navType === 'POP' || hash) return;
    // "instant" overrides the global `scroll-behavior: smooth` on <html>
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash, navType]);

  return null;
}
