/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Downloader } from './components/Downloader';
import { HowItWorks } from './components/HowItWorks';
import { Features } from './components/Features';
import { FaqSection } from './components/FaqSection';
import { AboutSection } from './components/AboutSection';
import { SeoContentSection } from './components/SeoContentSection';
import { Footer } from './components/Footer';
import {
  Banner728x90Ad,
  Banner320x50Ad,
  Banner160x300Ad,
  NativeBannerAd,
  StickyBottomAd,
  AdFillStatus,
} from './components/ads';
import { HistoryItem } from './types';
import {
  getDownloadHistory,
  saveDownloadToHistory,
  deleteHistoryItem,
  clearDownloadHistory,
} from './utils/history';
import { findLandingPageByPath, normalizePathname } from './seo/landingPages';
import { CONSOLIDATED_REDIRECTS } from './seo/navigationLinks';
import { useMediaQuery } from './hooks/useMediaQuery';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { OfflineIndicator } from './components/OfflineIndicator';

// Dynamic component code splitting
const DownloadHistory = React.lazy(() =>
  import('./components/DownloadHistory').then((m) => ({ default: m.DownloadHistory }))
);
const LegalModal = React.lazy(() =>
  import('./components/LegalModal').then((m) => ({ default: m.LegalModal }))
);
const SubpageRouter = React.lazy(() =>
  import('./components/SubpageRouter').then((m) => ({ default: m.SubpageRouter }))
);

export default function App() {
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const normalizedPath = normalizePathname(pathname);
  const consolidatedTarget = CONSOLIDATED_REDIRECTS[normalizedPath];
  const matchedLandingPage = findLandingPageByPath(pathname);
  const isHomePath = normalizedPath === '/' || normalizedPath === '/index.html';

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [legalModalType, setLegalModalType] = useState<'terms' | 'privacy' | null>(null);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const isWideDesktop = useMediaQuery('(min-width: 1536px)');
  const [leftSkyscraperStatus, setLeftSkyscraperStatus] = useState<AdFillStatus>('loading');
  const [rightSkyscraperStatus, setRightSkyscraperStatus] = useState<AdFillStatus>('loading');

  // Initialize history on mount
  useEffect(() => {
    setHistory(getDownloadHistory());

    // Listen for hash changes for direct SEO links like #terms or #privacy
    const checkHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#terms') {
        setLegalModalType('terms');
      } else if (hash === '#privacy') {
        setLegalModalType('privacy');
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  const handleDownloadSuccess = (item: {
    url: string;
    title: string;
    author: string;
    format: string;
    thumbnailUrl?: string;
  }) => {
    saveDownloadToHistory(item);
    setHistory(getDownloadHistory());
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = deleteHistoryItem(id);
    setHistory(updated);
  };

  const handleClearHistory = () => {
    clearDownloadHistory();
    setHistory([]);
  };

  if (consolidatedTarget) {
    if (typeof window !== 'undefined') {
      window.location.replace(consolidatedTarget);
    }
    return null;
  }

  if (matchedLandingPage) {
    return (
      <ThemeProvider>
        <React.Suspense fallback={null}>
          <SubpageRouter pathname={pathname} />
        </React.Suspense>
      </ThemeProvider>
    );
  }

  if (!isHomePath) {
    if (typeof window !== 'undefined') {
      window.location.replace('/');
    }
    return null;
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-white text-slate-900 dark:bg-[#0b0d10] dark:text-white flex flex-col font-sans relative pb-16 sm:pb-20">
        {/* Accessible Skip to Content Link for Keyboard and Screen Reader Users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-rose-600 focus:px-4 focus:py-2.5 focus:text-xs focus:font-bold focus:text-white focus:shadow-xl focus:ring-2 focus:ring-white focus:outline-none"
        >
          Skip to main content
        </a>
        
        {/* Desktop Skyscraper Banners (160x300) - Only mounted & visible on wide viewports (2xl: >= 1536px) */}
        {isWideDesktop && leftSkyscraperStatus !== 'unfilled' && (
          <aside
            aria-label="Side Advertisement Left"
            className="hidden 2xl:block fixed left-4 top-28 z-20 pointer-events-auto"
          >
            <div className="rounded-xl border border-slate-200/80 bg-white/95 p-1.5 shadow-sm backdrop-blur-sm dark:border-[#252a33] dark:bg-[#15181d]/95">
              <Banner160x300Ad
                showLabel={true}
                loading="eager"
                mountDelayMs={0}
                onStatusChange={setLeftSkyscraperStatus}
              />
            </div>
          </aside>
        )}

        {isWideDesktop && rightSkyscraperStatus !== 'unfilled' && (
          <aside
            aria-label="Side Advertisement Right"
            className="hidden 2xl:block fixed right-4 top-28 z-20 pointer-events-auto"
          >
            <div className="rounded-xl border border-slate-200/80 bg-white/95 p-1.5 shadow-sm backdrop-blur-sm dark:border-[#252a33] dark:bg-[#15181d]/95">
              <Banner160x300Ad
                showLabel={true}
                loading="eager"
                mountDelayMs={350}
                onStatusChange={setRightSkyscraperStatus}
              />
            </div>
          </aside>
        )}

        {/* 1. Header Navigation */}
        <Header
          onOpenHistory={() => setIsHistoryOpen(true)}
          historyCount={history.length}
        />

        {/* Main Content Area */}
        <main id="main-content" className="flex-1">
          {/* 2. Hero & Primary Downloader Functionality */}
          <Hero />
          
          <Downloader onSuccessDownload={handleDownloadSuccess} />

          {/* 3. Primary Post-Download Ad (Highest visibility below the tool) */}
          <div className="my-6">
            {isDesktop ? (
              <Banner728x90Ad loading="eager" mountDelayMs={0} />
            ) : (
              <Banner320x50Ad loading="eager" mountDelayMs={0} />
            )}
          </div>

          {/* 4. Secondary content: How It Works */}
          <HowItWorks />

          {/* 5. Native Banner Recommendations (High CTR viral content cards) */}
          <NativeBannerAd />

          {/* 6. Features Grid */}
          <Features />

          {/* 7. Mid-Page Responsive Banner */}
          <div className="my-8">
            {isDesktop ? (
              <Banner728x90Ad loading="lazy" mountDelayMs={250} />
            ) : (
              <Banner320x50Ad loading="lazy" mountDelayMs={250} />
            )}
          </div>

          {/* 8. Frequently Asked Questions */}
          <FaqSection />

          {/* 9. SEO Keyword Rich Guide Content */}
          <SeoContentSection />

          {/* 10. About Section */}
          <AboutSection />

          {/* 11. Pre-Footer Responsive Ad */}
          <div className="my-6">
            {isDesktop ? (
              <Banner728x90Ad loading="lazy" mountDelayMs={250} />
            ) : (
              <Banner320x50Ad loading="lazy" mountDelayMs={250} />
            )}
          </div>
        </main>

        {/* 12. Footer */}
        <Footer
          onOpenLegal={(type) => setLegalModalType(type)}
        />

        {/* 13. Mobile Floating Sticky Ad Bar (320x50, dismissible) */}
        {!isDesktop && <StickyBottomAd mountDelayMs={650} />}

        {/* 14. Timed PWA App Install Popup & Offline Indicator */}
        <PWAInstallPrompt delayMs={8000} />
        <OfflineIndicator />

        {/* Modals & Overlays - Lazy loaded on user interaction */}
        {isHistoryOpen && (
          <React.Suspense fallback={null}>
            <DownloadHistory
              isOpen={isHistoryOpen}
              onClose={() => setIsHistoryOpen(false)}
              history={history}
              onDeleteItem={handleDeleteHistoryItem}
              onClearAll={handleClearHistory}
            />
          </React.Suspense>
        )}

        {legalModalType && (
          <React.Suspense fallback={null}>
            <LegalModal
              type={legalModalType}
              onClose={() => setLegalModalType(null)}
            />
          </React.Suspense>
        )}
      </div>
    </ThemeProvider>
  );
}
