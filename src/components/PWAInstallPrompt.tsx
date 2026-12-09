import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Download, X, Smartphone } from 'lucide-react';
import { usePWAInstall, OPEN_PWA_PROMPT_EVENT } from '../hooks/usePWAInstall';
import { trackAnalyticsEvent } from '../utils/analytics';
import { getDownloaderI18n } from '../seo/downloaderI18n';

interface PWAInstallPromptProps {
  /** Delay before automatically showing the Download App popup after visiting (default: 3000ms) */
  delayMs?: number;
  lang?: string;
}

export const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ delayMs = 3000, lang = 'en' }) => {
  const t = getDownloaderI18n(lang);
  const { isInstallable, isInstalled, isInIframe, isDismissed, install, dismissPopup } =
    usePWAInstall();
  const [isOpen, setIsOpen] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const latestRef = useRef({ isInstallable, isInIframe });
  latestRef.current = { isInstallable, isInIframe };

  // Show the Download App popup automatically after delayMs unless already installed or dismissed this session
  useEffect(() => {
    if (isInstalled || isDismissed) {
      return;
    }

    const timer = window.setTimeout(() => {
      setStatusMessage(null);
      setIsOpen(true);
      trackAnalyticsEvent('pwa_prompt_shown', {
        trigger: 'timed_visit',
        installable: latestRef.current.isInstallable,
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [delayMs, isInstalled, isDismissed]);

  // Allow Header Download App button to open the popup cleanly on demand
  useEffect(() => {
    const handleOpenRequest = () => {
      if (!isInstalled) {
        setStatusMessage(null);
        setIsOpen(true);
        trackAnalyticsEvent('pwa_prompt_shown', {
          trigger: 'manual_button',
          installable: latestRef.current.isInstallable,
        });
      }
    };

    window.addEventListener(OPEN_PWA_PROMPT_EVENT, handleOpenRequest);
    return () => window.removeEventListener(OPEN_PWA_PROMPT_EVENT, handleOpenRequest);
  }, [isInstalled]);

  // Hide immediately if installed
  useEffect(() => {
    if (isInstalled) {
      setIsOpen(false);
    }
  }, [isInstalled]);

  // Clear status notice automatically if native installability becomes ready
  useEffect(() => {
    if (isInstallable && statusMessage) {
      setStatusMessage(null);
    }
  }, [isInstallable, statusMessage]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setStatusMessage(null);
    dismissPopup();
  }, [dismissPopup]);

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

  const handleDownloadAppClick = async () => {
    if (isInstalling) return;

    setIsInstalling(true);
    const outcome = await install();
    setIsInstalling(false);

    if (outcome === 'accepted' || outcome === 'dismissed') {
      setIsOpen(false);
      return;
    }

    if (isInIframe) {
      setStatusMessage('Open this site in a full browser tab to complete one-click installation.');
    } else {
      setStatusMessage('One-click app install is unavailable in this browser session.');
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
          aria-label="Close download app popup"
          className="absolute top-2.5 right-2.5 flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#222730] dark:hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Header Row with App Icon */}
        <div className="flex items-start gap-3 pr-8">
          <picture>
            <source srcSet="/icon-64x64.webp" type="image/webp" />
            <img
              src="/icon-64x64.png"
              alt="QuickTok App Icon"
              width={48}
              height={48}
              loading="lazy"
              decoding="async"
              className="h-12 w-12 shrink-0 rounded-xl border border-slate-200/70 object-cover shadow-sm dark:border-slate-700"
            />
          </picture>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wide text-rose-600 uppercase dark:text-rose-400">
              <Smartphone className="h-3 w-3" aria-hidden="true" />
              <span>QuickTok App</span>
            </div>
            <h2
              id="pwa-install-title"
              className="mt-0.5 text-sm font-extrabold text-slate-900 sm:text-base dark:text-white"
            >
              {t.appPromptTitle}
            </h2>
            <p
              id="pwa-install-desc"
              className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#b8bec9]"
            >
              {t.appPromptDesc}
            </p>
          </div>
        </div>

        {/* One-Click Primary Download App Action */}
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadAppClick}
            disabled={isInstalling}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:opacity-60"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{isInstalling ? t.appPromptInstalling : t.appPromptCta}</span>
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2a303b] dark:text-slate-200 dark:hover:bg-[#1e232b]"
          >
            {t.appPromptLater}
          </button>
        </div>

        {statusMessage && (
          <p className="mt-2.5 rounded-lg bg-slate-100 px-3 py-2 text-[11px] font-medium text-slate-700 dark:bg-[#0e1116] dark:text-slate-300">
            {statusMessage}
          </p>
        )}
      </div>
    </aside>
  );
};
