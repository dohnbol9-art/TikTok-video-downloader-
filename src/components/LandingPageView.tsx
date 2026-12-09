import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Globe,
  Sun,
  Moon,
  BookOpen,
  Share2,
  Check,
  Copy,
  History,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  LandingPageData,
  ENGLISH_GUIDE_LINKS,
  INTL_LINKS,
  LANDING_UI_LABELS,
} from '../seo/landingPages';
import { Downloader } from './Downloader';
import { Footer } from './Footer';
import {
  Banner728x90Ad,
  Banner320x50Ad,
  StickyBottomAd,
} from './ads';
import { HistoryItem } from '../types';
import {
  getDownloadHistory,
  saveDownloadToHistory,
  deleteHistoryItem,
  clearDownloadHistory,
} from '../utils/history';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { PWAInstallButton } from './PWAInstallButton';
import { PWAInstallPrompt } from './PWAInstallPrompt';
import { OfflineIndicator } from './OfflineIndicator';
import { getDownloaderI18n } from '../seo/downloaderI18n';

const DownloadHistory = React.lazy(() =>
  import('./DownloadHistory').then((m) => ({ default: m.DownloadHistory }))
);
const LegalModal = React.lazy(() =>
  import('./LegalModal').then((m) => ({ default: m.LegalModal }))
);

interface LandingPageViewProps {
  page: LandingPageData;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({ page }) => {
  const { theme, toggleTheme } = useTheme();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [legalModalType, setLegalModalType] = useState<'terms' | 'privacy' | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 768px)');

  useEffect(() => {
    setHistory(getDownloadHistory());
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
    setHistory(deleteHistoryItem(id));
  };

  const handleClearHistory = () => {
    clearDownloadHistory();
    setHistory([]);
  };

  const handleCopyPageLink = async () => {
    try {
      await navigator.clipboard.writeText(page.canonicalUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const ui = LANDING_UI_LABELS[page.lang] || LANDING_UI_LABELS.en;
  const downloaderT = getDownloaderI18n(page.lang);
  const encodedUrl = encodeURIComponent(page.canonicalUrl);
  const encodedTitle = encodeURIComponent(page.title);

  useEffect(() => {
    document.title = page.title;
    document.documentElement.lang = page.lang;
    document.documentElement.dir = page.dir;
    return () => {
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
    };
  }, [page.title, page.lang, page.dir]);

  return (
    <div
      dir={page.dir}
      className="min-h-screen bg-white text-slate-900 dark:bg-[#0b0d10] dark:text-white flex flex-col font-sans relative pb-16 sm:pb-20"
    >
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-rose-600 focus:px-4 focus:py-2.5 focus:text-xs focus:font-bold focus:text-white focus:shadow-xl focus:ring-2 focus:ring-white focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Matching QuickTok Top Bar */}
      <header className="sticky top-0 z-50 w-full glass">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="/" aria-label="QuickTok homepage" className="group flex items-center gap-2">
            <picture>
              <source srcSet="/icon-32x32.webp 1x, /icon-64x64.webp 2x" type="image/webp" />
              <img
                src="/icon-64x64.png"
                alt="QuickTok logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg object-cover shadow-sm transition-transform group-hover:scale-105"
              />
            </picture>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Quick<span className="text-rose-500">Tok</span>
            </span>
          </a>

          <div className="flex items-center gap-2">
            <a
              href="#downloader"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-700"
            >
              <span>{page.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>

            <PWAInstallButton compactMobile lang={page.lang} />

            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              title={downloaderT.historyButtonLabel}
              aria-label={downloaderT.historyButtonLabel}
              className="relative flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-[#252a33] dark:text-[#b8bec9] dark:hover:bg-[#15181d] dark:hover:text-white"
            >
              <History className="h-4 w-4" />
              {history.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                  {history.length > 9 ? '9+' : history.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? ui.lightModeLabel : ui.darkModeLabel}
              className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-all hover:bg-slate-100 dark:border-[#252a33] dark:text-[#b8bec9] dark:hover:bg-[#15181d]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {/* Breadcrumb + Hero Heading */}
        <section className="mx-auto max-w-4xl px-4 pt-5 pb-3 sm:px-6 sm:pt-7">
          <nav
            aria-label={ui.breadcrumbLabel}
            className="mb-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <a href="/" className="font-medium hover:text-rose-500">
              {page.homeLabel}
            </a>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate font-semibold text-slate-700 dark:text-slate-200">
              {page.h1}
            </span>
          </nav>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-[#15181d]">
            <div className="text-[10px] font-bold tracking-wider text-rose-600 uppercase dark:text-rose-400">
              {page.kicker}
            </div>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl dark:text-white">
              {page.h1}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-[#b8bec9]">
              {page.intro}
            </p>
          </div>
        </section>

        {/* Live Embedded TikTok Downloader Tool (Directly Usable on Landing Page) */}
        <div className="py-2">
          <Downloader lang={page.lang} onSuccessDownload={handleDownloadSuccess} />
        </div>

        {/* Responsive Post-Downloader Banner */}
        <div className="my-5">
          {isDesktop ? (
            <Banner728x90Ad loading="eager" mountDelayMs={150} />
          ) : (
            <Banner320x50Ad loading="eager" mountDelayMs={150} />
          )}
        </div>

        {/* Quick Summary & Share Strip */}
        <section className="mx-auto max-w-4xl px-4 pb-4 sm:px-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#15181d]">
            <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#0b0d10]">
                <dt className="text-[10px] font-semibold text-slate-500 uppercase dark:text-slate-400">{ui.formatsLabel}</dt>
                <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">{ui.formatsValue}</dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#0b0d10]">
                <dt className="text-[10px] font-semibold text-slate-500 uppercase dark:text-slate-400">{ui.watermarkLabel}</dt>
                <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">{ui.watermarkValue}</dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#0b0d10]">
                <dt className="text-[10px] font-semibold text-slate-500 uppercase dark:text-slate-400">{ui.costLabel}</dt>
                <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">{ui.costValue}</dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#0b0d10]">
                <dt className="text-[10px] font-semibold text-slate-500 uppercase dark:text-slate-400">{ui.devicesLabel}</dt>
                <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">{ui.devicesValue}</dd>
              </div>
            </dl>

            {/* Social Sharing Links */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                <Share2 className="h-3.5 w-3.5 text-rose-500" />
                {ui.shareLabel}
              </span>
              <a
                href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 transition-colors hover:border-rose-400 hover:text-rose-500 dark:border-slate-800 dark:text-slate-300"
              >
                WhatsApp
              </a>
              <a
                href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 transition-colors hover:border-rose-400 hover:text-rose-500 dark:border-slate-800 dark:text-slate-300"
              >
                Telegram
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 transition-colors hover:border-rose-400 hover:text-rose-500 dark:border-slate-800 dark:text-slate-300"
              >
                X / Twitter
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 transition-colors hover:border-rose-400 hover:text-rose-500 dark:border-slate-800 dark:text-slate-300"
              >
                Facebook
              </a>
              <button
                type="button"
                onClick={handleCopyPageLink}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 transition-colors hover:border-rose-400 hover:text-rose-500 dark:border-slate-800 dark:text-slate-300"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-500" />
                    <span>{ui.copiedLabel}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>{ui.copyLinkLabel}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Step-by-step Guide */}
        <section className="mx-auto max-w-4xl px-4 py-4 sm:px-6">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            {page.stepsHeading}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {page.steps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15181d]"
              >
                <span className="font-mono text-2xl font-extrabold text-rose-600 dark:text-rose-400">
                  0{index + 1}
                </span>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-[#b8bec9]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Detailed Content Sections */}
        <section className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
          {page.sections.map((section) => (
            <article
              key={section.heading}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#15181d]"
            >
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-[#b8bec9]">
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 space-y-2 text-xs text-slate-700 sm:text-sm dark:text-[#b8bec9]">
                  {section.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </section>

        {/* Genuine FAQs */}
        <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            {page.faqHeading}
          </h2>
          <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#15181d]">
            {page.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              const triggerId = `landing-faq-trigger-${idx}`;
              const panelId = `landing-faq-panel-${idx}`;
              return (
                <div key={faq.question} className="overflow-hidden">
                  <button
                    id={triggerId}
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex min-h-[48px] w-full items-center justify-between p-5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-[#101217]"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                  >
                    <span className="text-sm font-semibold text-slate-900 sm:text-base dark:text-white">
                      {faq.question}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-rose-500' : ''
                      }`}
                    />
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={
                      isOpen
                        ? 'px-5 pb-5 text-sm leading-relaxed text-slate-600 dark:text-[#b8bec9]'
                        : 'hidden'
                    }
                    aria-hidden={!isOpen}
                  >
                    {faq.answer}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Contextual Internal Links */}
        <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#15181d]">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
              {page.relatedHeading}
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {page.relatedLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-colors hover:border-rose-400 dark:border-slate-800 dark:bg-[#0b0d10]"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 sm:text-sm dark:text-white">
                      {link.label}
                    </div>
                    {link.description && (
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {link.description}
                      </div>
                    )}
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-rose-500" />
                </a>
              ))}
            </div>

            {/* All Guides & Languages Strip */}
            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-xs dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                  <BookOpen className="h-3.5 w-3.5 text-rose-500" />
                  {ui.guidesLabel}
                </span>
                {ENGLISH_GUIDE_LINKS.map((g, idx) => (
                  <a
                    key={`${g.label}-${idx}`}
                    href={g.href}
                    hrefLang="en"
                    className={`rounded-md px-2.5 py-1.5 transition-colors ${
                      g.href === page.slug
                        ? 'bg-rose-600 font-semibold text-white'
                        : 'bg-slate-100 text-slate-600 hover:text-rose-500 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {g.label}
                  </a>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                  <Globe className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  {ui.languagesLabel}
                </span>
                <a
                  href="/"
                  hrefLang="en"
                  className="inline-flex min-h-[36px] items-center rounded-md bg-slate-100 px-3 py-1.5 text-slate-700 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-200"
                >
                  English
                </a>
                {INTL_LINKS.map((l, idx) => (
                  <a
                    key={`${l.label}-${idx}`}
                    href={l.href}
                    hrefLang={l.href.replace(/[/#]/g, '')}
                    className={`inline-flex min-h-[36px] items-center rounded-md px-3 py-1.5 transition-colors ${
                      l.href === page.slug
                        ? 'bg-rose-600 font-semibold text-white'
                        : 'bg-slate-100 text-slate-700 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Pre-Footer Responsive Banner */}
        <div className="my-5">
          {isDesktop ? (
            <Banner728x90Ad loading="lazy" mountDelayMs={250} />
          ) : (
            <Banner320x50Ad loading="lazy" mountDelayMs={250} />
          )}
        </div>
      </main>

      <Footer onOpenLegal={(type) => setLegalModalType(type)} />

      {!isDesktop && <StickyBottomAd mountDelayMs={650} />}

      <PWAInstallPrompt delayMs={2500} lang={page.lang} />
      <OfflineIndicator lang={page.lang} />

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
  );
};

