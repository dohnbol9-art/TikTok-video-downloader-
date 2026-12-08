import React from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compactMobile?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compactMobile = false }) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();

  // Only show when 1-click native install is available and app is not already installed
  if (isInstalled || !isInstallable) {
    return null;
  }

  const handleClick = async () => {
    await install();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Download QuickTok App"
      aria-label="Download QuickTok App"
      className="flex h-10 min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-600/10 px-2.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-600 hover:text-white sm:px-3 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white"
    >
      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">Download App</span>
      {!compactMobile && <span className="sm:hidden">App</span>}
    </button>
  );
};
