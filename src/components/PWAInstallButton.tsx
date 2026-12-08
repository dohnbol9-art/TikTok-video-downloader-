import React from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall, triggerOpenPWAInstallPrompt } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compactMobile?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compactMobile = false }) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();

  // Hide button automatically when already running as an installed standalone PWA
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
      title="Download QuickTok App"
      aria-label="Download QuickTok App"
      className={
        compactMobile
          ? 'flex h-10 min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-600/10 px-2.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-600 hover:text-white sm:px-3 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white'
          : 'flex h-10 min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-600/10 px-2.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-600 hover:text-white sm:px-3 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white'
      }
    >
      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className={compactMobile ? 'hidden sm:inline' : 'hidden sm:inline'}>Install App</span>
      {!compactMobile && <span className="sm:hidden">App</span>}
    </button>
  );
};
