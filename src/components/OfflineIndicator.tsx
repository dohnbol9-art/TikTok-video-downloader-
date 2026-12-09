import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { getDownloaderI18n } from '../seo/downloaderI18n';

interface OfflineIndicatorProps {
  lang?: string;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ lang = 'en' }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  const t = getDownloaderI18n(lang);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-4 z-50 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white shadow-lg md:bottom-6"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{t.offlineBanner}</span>
    </div>
  );
};
