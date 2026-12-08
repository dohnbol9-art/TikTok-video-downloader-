import { useEffect, useState, useCallback } from 'react';
import { trackAnalyticsEvent } from '../utils/analytics';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __quicktokDeferredPrompt?: BeforeInstallPromptEvent | null;
    __quicktokAppInstalled?: boolean;
  }
}

const DISMISS_STORAGE_KEY = 'quicktok_pwa_install_dismissed_at';
const DISMISS_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours
export const OPEN_PWA_PROMPT_EVENT = 'quicktok:open-pwa-install';

let sharedDeferredPrompt: BeforeInstallPromptEvent | null = null;
let sharedIsInstalled = false;
const subscribers = new Set<() => void>();

function notifySubscribers() {
  subscribers.forEach((cb) => cb());
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    Boolean(window.__quicktokAppInstalled) ||
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

if (typeof window !== 'undefined') {
  sharedIsInstalled = detectStandalone();

  // Pick up event if it already fired during initial HTML parsing
  if (window.__quicktokDeferredPrompt) {
    sharedDeferredPrompt = window.__quicktokDeferredPrompt;
  }

  window.addEventListener('quicktok:deferred-prompt-ready', () => {
    if (window.__quicktokDeferredPrompt) {
      sharedDeferredPrompt = window.__quicktokDeferredPrompt;
      notifySubscribers();
    }
  });

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    sharedDeferredPrompt = e as BeforeInstallPromptEvent;
    window.__quicktokDeferredPrompt = sharedDeferredPrompt;
    notifySubscribers();
  });

  window.addEventListener('appinstalled', () => {
    sharedIsInstalled = true;
    sharedDeferredPrompt = null;
    window.__quicktokDeferredPrompt = null;
    window.__quicktokAppInstalled = true;
    notifySubscribers();
    trackAnalyticsEvent('pwa_install_accepted', { source: 'browser_appinstalled' });
  });
}

function readDismissedState(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return false;
    const dismissedAt = Number(raw);
    if (!Number.isFinite(dismissedAt)) return false;
    return Date.now() - dismissedAt < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

export function triggerOpenPWAInstallPrompt(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_PWA_PROMPT_EVENT));
  }
}

export function usePWAInstall() {
  const [, setTick] = useState(0);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(() => readDismissedState());

  useEffect(() => {
    const forceUpdate = () => setTick((n) => n + 1);
    subscribers.add(forceUpdate);

    // Sync deferred prompt again in case it arrived between module init and mount
    if (window.__quicktokDeferredPrompt && !sharedDeferredPrompt) {
      sharedDeferredPrompt = window.__quicktokDeferredPrompt;
      forceUpdate();
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    setIsIOS(isIOSDevice);
    setIsAndroid(/android/.test(ua));

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayChange = () => {
      sharedIsInstalled = detectStandalone();
      notifySubscribers();
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleDisplayChange);
    } else {
      mediaQuery.addListener(handleDisplayChange);
    }

    return () => {
      subscribers.delete(forceUpdate);
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleDisplayChange);
      } else {
        mediaQuery.removeListener(handleDisplayChange);
      }
    };
  }, []);

  const install = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const promptEvent = sharedDeferredPrompt || window.__quicktokDeferredPrompt;
    if (!promptEvent) {
      return 'unavailable';
    }
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === 'accepted') {
        sharedIsInstalled = true;
        sharedDeferredPrompt = null;
        window.__quicktokDeferredPrompt = null;
        notifySubscribers();
        return 'accepted';
      }
      trackAnalyticsEvent('pwa_install_dismissed', { source: 'native_prompt' });
      return 'dismissed';
    } catch {
      return 'unavailable';
    }
  }, []);

  const dismissPopup = useCallback(() => {
    setIsDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage restrictions
    }
    trackAnalyticsEvent('pwa_install_dismissed', { source: 'in_app_popup' });
  }, []);

  return {
    isInstallable: Boolean(sharedDeferredPrompt || (typeof window !== 'undefined' && window.__quicktokDeferredPrompt)),
    isInstalled: sharedIsInstalled,
    isIOS,
    isAndroid,
    isDismissed,
    install,
    dismissPopup,
  };
}
