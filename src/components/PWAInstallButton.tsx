import React from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall, triggerOpenPWAInstallPrompt } from '../hooks/usePWAInstall';
import { getDownloaderI18n } from '../seo/downloaderI18n';

interface PWAInstallButtonProps {
  compactMobile?: boolean;
  lang?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compactMobile = false,
  lang = 'en',
}) => {
  const t = getDownloaderI18n(lang);
  const { isInstallable, isInstalled, install } = usePWAInstall();

  // Hide only when already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome !== 'unavailable') return;
    }
    triggerOpenPWAInstallPrompt();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={t.appButtonLabel}
      aria-label={t.appButtonLabel}
      className="flex h-10 min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-600/10 px-2.5 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-600 hover:text-white sm:px-3 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white"
    >
      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">{t.appButtonLabel}</span>
      {!compactMobile && <span className="sm:hidden">{t.appButtonShort}</span>}
    </button>
  );
};
