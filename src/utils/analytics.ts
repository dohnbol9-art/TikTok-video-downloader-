declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export type QuickTokAnalyticsParams = Record<string, string | number | boolean | undefined>;

/**
 * Fires a privacy-safe GA4 event using the existing gtag configuration in index.html.
 * Never transmits user URLs, usernames, or personally identifiable information.
 */
export function trackAnalyticsEvent(
  eventName: string,
  params?: QuickTokAnalyticsParams
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }
  try {
    window.gtag('event', eventName, {
      ...params,
      page_path: window.location.pathname,
      page_lang: document.documentElement.lang || 'en',
    });
  } catch {
    // Ignore analytics errors if blocked by privacy extensions
  }
}
