import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Banner320x50Ad } from './Banner320x50Ad';
import { AdFillStatus } from './AdsterraIframeBanner';

export interface StickyBottomAdProps {
  className?: string;
  mountDelayMs?: number;
}

export const StickyBottomAd: React.FC<StickyBottomAdProps> = ({
  className = '',
  mountDelayMs = 600,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [adStatus, setAdStatus] = useState<AdFillStatus>('loading');

  if (isDismissed || adStatus === 'unfilled') return null;

  return (
    <aside
      aria-label="Floating Advertisement Bar"
      className={`fixed bottom-0 left-0 right-0 z-40 flex flex-col items-center justify-end pointer-events-none pb-1 px-1 sm:px-2 ${className}`}
    >
      <div className="pointer-events-auto relative flex flex-col items-center max-w-full rounded-t-xl border border-b-0 border-slate-200/90 bg-white/95 px-0.5 sm:px-2 pt-1 shadow-lg backdrop-blur-md dark:border-[#252a33] dark:bg-[#15181d]/95">
        <div className="flex items-center justify-between gap-3 w-full px-1.5">
          <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 select-none">
            Advertisement
          </span>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            aria-label="Close Advertisement"
            title="Dismiss ad"
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center p-2 rounded-full text-slate-600 hover:text-slate-900 dark:text-[#b8bec9] dark:hover:text-white transition-colors"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-200 dark:bg-[#252a33]">
              <X className="h-2.5 w-2.5" />
            </span>
          </button>
        </div>

        <div className="py-0.5 max-w-full overflow-hidden">
          <Banner320x50Ad
            showLabel={false}
            className="my-0 px-0"
            loading="eager"
            mountDelayMs={mountDelayMs}
            onStatusChange={setAdStatus}
          />
        </div>
      </div>
    </aside>
  );
};
