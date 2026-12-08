import React, { useEffect, useRef, useState } from 'react';

export type AdFillStatus = 'loading' | 'filled' | 'unfilled';

export interface AdsterraIframeBannerProps {
  adKey: string;
  width: number;
  height: number;
  title: string;
  ariaLabel: string;
  labelText?: string;
  showLabel?: boolean;
  className?: string;
  /** 'eager' mounts immediately; 'lazy' waits until slot nears viewport via IntersectionObserver */
  loading?: 'lazy' | 'eager';
  /** Optional delay in ms before injecting iframe to avoid simultaneous collisions on shared zone keys */
  mountDelayMs?: number;
  /** 'section' for standalone page placements, 'div' for sidebars/nested wrappers */
  as?: 'section' | 'div';
  onStatusChange?: (status: AdFillStatus) => void;
}

function hasVisibleAdCreative(doc: Document | null | undefined): boolean {
  if (!doc || !doc.body) return false;

  const creativeNodes = doc.body.querySelectorAll('iframe, img, a, ins, object, embed, canvas, svg');
  for (const node of creativeNodes) {
    if (node instanceof HTMLElement) {
      const rect = node.getBoundingClientRect();
      const attrW = parseInt(node.getAttribute('width') || '0', 10);
      const attrH = parseInt(node.getAttribute('height') || '0', 10);
      if (rect.width > 1 || rect.height > 1 || attrW > 1 || attrH > 1) {
        return true;
      }
    } else {
      return true;
    }
  }

  for (const child of Array.from(doc.body.children)) {
    const tag = child.tagName.toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') continue;
    if (child instanceof HTMLElement && child.getBoundingClientRect().height > 1) {
      return true;
    }
  }

  return false;
}

export const AdsterraIframeBanner: React.FC<AdsterraIframeBannerProps> = ({
  adKey,
  width,
  height,
  title,
  ariaLabel,
  labelText = 'Advertisement',
  showLabel = true,
  className = '',
  loading = 'lazy',
  mountDelayMs = 0,
  as = 'section',
  onStatusChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const loadCleanupRef = useRef<(() => void) | null>(null);
  const [shouldRenderIframe, setShouldRenderIframe] = useState(loading === 'eager' && mountDelayMs === 0);
  const [status, setStatus] = useState<AdFillStatus>('loading');

  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  useEffect(() => {
    return () => {
      loadCleanupRef.current?.();
      loadCleanupRef.current = null;
    };
  }, []);

  useEffect(() => {
    onStatusChangeRef.current?.(status);
  }, [status]);

  const updateStatus = (next: AdFillStatus) => {
    setStatus((prev) => (prev === next ? prev : next));
  };

  // Trigger iframe mount cleanly: immediately for primary eager slots, or when approaching viewport for secondary slots
  useEffect(() => {
    if (shouldRenderIframe) return;

    let delayTimer: number | undefined;
    const scheduleMount = () => {
      if (mountDelayMs > 0) {
        delayTimer = window.setTimeout(() => setShouldRenderIframe(true), mountDelayMs);
      } else {
        setShouldRenderIframe(true);
      }
    };

    if (loading === 'eager' || typeof IntersectionObserver !== 'function') {
      scheduleMount();
      return () => {
        if (delayTimer) window.clearTimeout(delayTimer);
      };
    }

    const target = containerRef.current;
    if (!target) {
      scheduleMount();
      return () => {
        if (delayTimer) window.clearTimeout(delayTimer);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          scheduleMount();
        }
      },
      { rootMargin: '300px 0px' }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
      if (delayTimer) window.clearTimeout(delayTimer);
    };
  }, [loading, mountDelayMs, shouldRenderIframe]);

  // Monitor creative fill inside srcDoc and collapse gracefully if unfilled/blocked/403
  useEffect(() => {
    if (!shouldRenderIframe || status !== 'loading') return;

    const hardTimeout = window.setTimeout(() => {
      const iframeDoc = iframeRef.current?.contentDocument;
      if (hasVisibleAdCreative(iframeDoc)) {
        updateStatus('filled');
      } else {
        updateStatus('unfilled');
      }
    }, 8000);

    return () => window.clearTimeout(hardTimeout);
  }, [shouldRenderIframe, status]);

  const handleIframeLoad = () => {
    loadCleanupRef.current?.();
    loadCleanupRef.current = null;

    const iframe = iframeRef.current;
    if (!iframe) return;

    let doc: Document | null = null;
    let win: (Window & { __qtScriptError?: boolean; __qtScriptLoaded?: boolean }) | null = null;

    try {
      doc = iframe.contentDocument;
      win = iframe.contentWindow as (Window & { __qtScriptError?: boolean; __qtScriptLoaded?: boolean }) | null;
    } catch {
      return;
    }

    if (!doc) return;

    if (hasVisibleAdCreative(doc)) {
      updateStatus('filled');
      return;
    }

    if (win?.__qtScriptError) {
      updateStatus('unfilled');
      return;
    }

    let postLoadTimer: number | undefined;
    let observer: MutationObserver | undefined;

    const cleanup = () => {
      observer?.disconnect();
      if (postLoadTimer) {
        window.clearTimeout(postLoadTimer);
        postLoadTimer = undefined;
      }
    };

    const verifyFill = () => {
      if (hasVisibleAdCreative(doc)) {
        cleanup();
        updateStatus('filled');
        return true;
      }
      if (win?.__qtScriptError) {
        cleanup();
        updateStatus('unfilled');
        return true;
      }
      return false;
    };

    if (doc.body && typeof MutationObserver === 'function') {
      observer = new MutationObserver(() => {
        verifyFill();
      });
      observer.observe(doc.body, { childList: true, subtree: true });
    }

    // Give Adsterra's script time to fetch & append its creative iframe on slow mobile networks
    postLoadTimer = window.setTimeout(() => {
      if (!verifyFill()) {
        cleanup();
        updateStatus('unfilled');
      }
    }, 6000);

    loadCleanupRef.current = cleanup;
  };

  if (status === 'unfilled') {
    return null;
  }

  // Note: Declaring matching color-scheme and transparent background prevents Chromium's
  // white canvas override on srcDoc iframes inside dark-mode parent documents.
  const adHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="color-scheme" content="light dark">
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: ${width}px;
      height: ${height}px;
      display: flex;
      justify-content: center;
      align-items: center;
      background: transparent !important;
      overflow: hidden;
      color-scheme: light dark;
    }
    iframe, img, ins {
      max-width: 100%;
    }
  </style>
</head>
<body>
  <script type="text/javascript">
    window.__qtScriptError = false;
    window.__qtScriptLoaded = false;
    atOptions = {
      'key': '${adKey}',
      'format': 'iframe',
      'height': ${height},
      'width': ${width},
      'params': {}
    };
  </script>
  <script
    type="text/javascript"
    data-cfasync="false"
    src="https://bellnewyork.org/22/${adKey}"
    onload="window.__qtScriptLoaded=true"
    onerror="window.__qtScriptError=true"
  ></script>
</body>
</html>`;

  const ContainerTag = as;
  const labelSizeClass = width <= 160 ? 'mb-1 text-[9px]' : 'mb-1 text-[10px]';
  const outerSpacing =
    width === 728
      ? 'mx-auto my-6 flex w-full max-w-full flex-col items-center justify-center overflow-hidden px-2'
      : width === 320
        ? 'mx-auto my-4 flex w-full max-w-full flex-col items-center justify-center overflow-hidden px-1'
        : 'flex flex-col items-center justify-center overflow-hidden';

  return (
    <ContainerTag aria-label={ariaLabel} className={`${outerSpacing} ${className}`}>
      {showLabel && (
        <span className={`${labelSizeClass} font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400`}>
          {labelText}
        </span>
      )}
      <div
        ref={containerRef}
        className="flex items-center justify-center overflow-hidden transition-all"
        style={{
          width: `${width}px`,
          height: `${height}px`,
          maxWidth: '100%',
        }}
      >
        {shouldRenderIframe && (
          <iframe
            ref={iframeRef}
            title={title}
            width={width}
            height={height}
            loading="eager"
            onLoad={handleIframeLoad}
            style={{
              width: `${width}px`,
              height: `${height}px`,
              maxWidth: '100%',
              border: 'none',
              overflow: 'hidden',
              backgroundColor: 'transparent',
              colorScheme: 'normal',
            }}
            scrolling="no"
            referrerPolicy="no-referrer-when-downgrade"
            srcDoc={adHtml}
          />
        )}
      </div>
    </ContainerTag>
  );
};
