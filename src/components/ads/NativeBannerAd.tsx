import React, { useEffect, useRef, useState } from 'react';

export interface NativeBannerAdProps {
  className?: string;
  showLabel?: boolean;
}

function hasNativeCreativeContent(el: HTMLElement): boolean {
  const creativeNodes = el.querySelectorAll('iframe, img, a, div, ins');
  for (const node of creativeNodes) {
    if (node instanceof HTMLElement) {
      const rect = node.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        return true;
      }
    }
  }
  return false;
}

export const NativeBannerAd: React.FC<NativeBannerAdProps> = ({
  className = '',
  showLabel = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'filled' | 'unfilled'>('loading');

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    let isDisposed = false;
    let observer: MutationObserver | undefined;
    let postLoadTimer: number | undefined;

    host.innerHTML = '';

    const containerDiv = document.createElement('div');
    containerDiv.id = 'container-86fcd8badeced8e09f66201ce1a65115';
    containerDiv.style.width = '100%';
    host.appendChild(containerDiv);

    const checkCreative = () => {
      if (isDisposed) return false;
      if (hasNativeCreativeContent(containerDiv)) {
        observer?.disconnect();
        if (postLoadTimer) window.clearTimeout(postLoadTimer);
        window.clearTimeout(hardTimeout);
        setStatus('filled');
        return true;
      }
      return false;
    };

    if (typeof MutationObserver === 'function') {
      observer = new MutationObserver(() => {
        checkCreative();
      });
      observer.observe(containerDiv, { childList: true, subtree: true });
    }

    const hardTimeout = window.setTimeout(() => {
      if (!isDisposed && !checkCreative()) {
        observer?.disconnect();
        setStatus('unfilled');
      }
    }, 8000);

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = 'https://bellnewyork.org/21/86fcd8badeced8e09f66201ce1a65115';
    script.onload = () => {
      if (isDisposed) return;
      postLoadTimer = window.setTimeout(() => {
        if (!isDisposed && !checkCreative()) {
          observer?.disconnect();
          window.clearTimeout(hardTimeout);
          setStatus('unfilled');
        }
      }, 6000);
    };
    script.onerror = () => {
      if (isDisposed) return;
      observer?.disconnect();
      if (postLoadTimer) window.clearTimeout(postLoadTimer);
      window.clearTimeout(hardTimeout);
      setStatus('unfilled');
    };

    host.appendChild(script);

    return () => {
      isDisposed = true;
      observer?.disconnect();
      if (postLoadTimer) window.clearTimeout(postLoadTimer);
      window.clearTimeout(hardTimeout);
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, []);

  if (status === 'unfilled') {
    return null;
  }

  return (
    <section
      aria-label="Sponsored Recommendations"
      className={`mx-auto my-8 w-full max-w-4xl px-4 ${className}`}
    >
      {showLabel && (
        <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          <span>Sponsored Recommendations</span>
          <span>Advertisement</span>
        </div>
      )}
      <div
        ref={containerRef}
        className="relative isolate min-h-[120px] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 sm:p-4 shadow-sm dark:border-[#252a33] dark:bg-[#15181d]"
      />
    </section>
  );
};
