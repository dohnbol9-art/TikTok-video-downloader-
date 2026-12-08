import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Download, X, Share, PlusSquare, MoreVertical, Smartphone } from 'lucide-react';
import { usePWAInstall, OPEN_PWA_PROMPT_EVENT } from '../hooks/usePWAInstall';
import { trackAnalyticsEvent } from '../utils/analytics';

interface PWAInstallPromptProps {
  /** Delay before automatically showing the install popup after visiting (default: 3500ms) */
  delayMs?: number;
}

export const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ delayMs = 3500 }) => {
  const { isInstallable, isInstalled, isIOS, isDismissed, install, dismissPopup } = usePWAInstall();
  const [isOpen, setIsOpen] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  // Keep latest flags in refs so timer does not reset when beforeinstallprompt or platform detection updates
  const latestRef = useRef({ isInstallable, isIOS });
  latestRef.current = { isInstallable, isIOS };

  // Show popup automatically after delayMs for non-installed visitors who have not dismissed recently
  useEffect(() => {
    if (isInstalled || isDismissed) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsOpen(true);
      trackAnalyticsEvent('pwa_prompt_shown', {
        trigger: 'timed_visit',
        installable: latestRef.current.isInstallable,
        ios: latestRef.current.isIOS,
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [delayMs, isInstalled, isDismissed]);

  // Allow Header / UI install buttons to open the popup explicitly at any time
  useEffect(() => {
    const handleOpenRequest = () => {
      if (!isInstalled) {
        setIsOpen(true);
        trackAnalyticsEvent('pwa_prompt_shown', {
          trigger: 'manual_button',
          installable: latestRef.current.isInstallable,
          ios: latestRef.current.isIOS,
        });
      }
    };

    window.addEventListener(OPEN_PWA_PROMPT_EVENT, handleOpenRequest);
    return () => window.removeEventListener(OPEN_PWA_PROMPT_EVENT, handleOpenRequest);
  }, [isInstalled]);

  // Hide immediately if the user finishes installing the app
  useEffect(() => {
    if (isInstalled) {
      setIsOpen(false);
    }
  }, [isInstalled]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    dismissPopup();
  }, [dismissPopup]);

  // Close cleanly on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose]);

  const handleInstallClick = async () => {
    if (!isInstallable || isInstalling) return;
    setIsInstalling(true);
    const outcome = await install();
    setIsInstalling(false);
    if (outcome === 'accepted' || outcome === 'dismissed') {
      setIsOpen(false);
    }
  };

  if (isInstalled || !isOpen) {
    return null;
  }

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="pwa-install-title"
      aria-describedby="pwa-install-desc"
      className="fixed inset-x-3 bottom-24 z-[9990] mx-auto max-w-sm transition-all duration-300 md:inset-x-auto md:right-6 md:bottom-6 md:w-[376px]"
    >
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl ring-1 ring-black/10 dark:border-[#2a303b] dark:bg-[#15181d] dark:ring-white/10">
        {/* Top brand accent strip */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-400 via-rose-500 to-rose-600" />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close install app popup"
          className="absolute top-2.5 right-2.5 flex h-9 w-9 min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-[#222730] dark:hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Header Row with App Icon */}
        <div className="flex items-start gap-3 pr-8">
          <img
            src="/icon-192x192.png"
            alt="QuickTok App Icon"
            width={48}
            height={48}
            className="h-12 w-12 shrink-0 rounded-xl border border-slate-200/70 object-cover shadow-sm dark:border-slate-700"
          />
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wide text-rose-600 uppercase dark:text-rose-400">
              <Smartphone className="h-3 w-3" aria-hidden="true" />
              <span>QuickTok Web App</span>
            </div>
            <h3
              id="pwa-install-title"
              className="mt-0.5 text-sm font-extrabold text-slate-900 sm:text-base dark:text-white"
            >
              Download QuickTok App
            </h3>
            <p
              id="pwa-install-desc"
              className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#b8bec9]"
            >
              Install QuickTok on your device for instant 1-tap TikTok HD video &amp; MP3 downloads.
            </p>
          </div>
        </div>

        {/* Action / Instructions Body */}
        {isInstallable ? (
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleInstallClick}
              disabled={isInstalling}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{isInstalling ? 'Installing...' : 'Install App'}</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2a303b] dark:text-slate-200 dark:hover:bg-[#1e232b]"
            >
              Not now
            </button>
          </div>
        ) : isIOS ? (
          <div className="mt-3.5 space-y-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs text-slate-700 dark:border-[#252a33] dark:bg-[#0e1116] dark:text-slate-200">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                  1
                </span>
                <span className="flex items-center gap-1">
                  Tap the <Share className="inline h-3.5 w-3.5 text-rose-500" aria-hidden="true" />{' '}
                  <strong>Share</strong> button in Safari
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                  2
                </span>
                <span className="flex items-center gap-1">
                  Tap <PlusSquare className="inline h-3.5 w-3.5 text-rose-500" aria-hidden="true" />{' '}
                  <strong>Add to Home Screen</strong>
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-700"
              >
                Got it
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2a303b] dark:text-slate-200 dark:hover:bg-[#1e232b]"
              >
                Not now
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3.5 space-y-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs text-slate-700 dark:border-[#252a33] dark:bg-[#0e1116] dark:text-slate-200">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                  1
                </span>
                <span className="flex items-center gap-1">
                  Open browser menu{' '}
                  <MoreVertical className="inline h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                  2
                </span>
                <span>
                  Select <strong>Install app</strong> or <strong>Add to Home screen</strong>
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-700"
              >
                Got it
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2a303b] dark:text-slate-200 dark:hover:bg-[#1e232b]"
              >
                Not now
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
