import React from 'react';
import { ENGLISH_GUIDE_LINKS, INTL_LINKS } from '../seo/navigationLinks';

interface FooterProps {
  onOpenLegal: (type: 'terms' | 'privacy') => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenLegal }) => {
  return (
    <footer className="mt-20 border-t border-slate-200/80 bg-white dark:border-[#252a33] dark:bg-[#101217]">
      
      {/* Responsible Use Notice Banner */}
      <div className="border-b border-slate-100 bg-slate-50/50 py-3 text-center text-xs text-slate-600 dark:border-[#252a33] dark:bg-[#0b0d10] dark:text-[#b8bec9]">
        <div className="mx-auto max-w-4xl px-4">
          <span className="font-semibold text-slate-800 dark:text-white">Responsible Use:</span> Only download content when you have the right or permission to do so. Respect copyright, platform terms, and applicable laws.
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          
          {/* Brand mark */}
          <div className="flex flex-col items-center sm:items-start">
            <div className="flex items-center gap-2">
              <picture>
                <source srcSet="/icon-32x32.webp 1x, /icon-64x64.webp 2x" type="image/webp" />
                <img
                  src="/icon-64x64.png"
                  alt="QuickTok logo"
                  width={28}
                  height={28}
                  loading="lazy"
                  className="h-7 w-7 rounded-lg object-cover shadow-sm"
                />
              </picture>
              <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Quick<span className="text-rose-600 dark:text-rose-400">Tok</span>
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-[#b8bec9]">
              Fast & Simple TikTok Video Downloads
            </p>
          </div>

          {/* Links */}
          <nav aria-label="Footer Navigation" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-medium text-slate-700 dark:text-[#b8bec9]">
            <a href="/#downloader" className="inline-flex min-h-[36px] items-center rounded-md px-2 py-1 hover:text-rose-600 dark:hover:text-rose-400">Downloader</a>
            <a href="/#how-it-works" className="inline-flex min-h-[36px] items-center rounded-md px-2 py-1 hover:text-rose-600 dark:hover:text-rose-400">How It Works</a>
            <a href="/#features" className="inline-flex min-h-[36px] items-center rounded-md px-2 py-1 hover:text-rose-600 dark:hover:text-rose-400">Features</a>
            <a href="/#faq" className="inline-flex min-h-[36px] items-center rounded-md px-2 py-1 hover:text-rose-600 dark:hover:text-rose-400">FAQ</a>
            <a href="/#about" className="inline-flex min-h-[36px] items-center rounded-md px-2 py-1 hover:text-rose-600 dark:hover:text-rose-400">About</a>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="inline-flex min-h-[36px] items-center rounded-md px-2 py-1 hover:text-rose-600 dark:hover:text-rose-400"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="inline-flex min-h-[36px] items-center rounded-md px-2 py-1 hover:text-rose-600 dark:hover:text-rose-400"
            >
              Privacy Policy
            </button>
          </nav>
        </div>

        {/* Crawlable SEO Guides & International Language Links */}
        <div className="mt-6 border-t border-slate-100 pt-5 space-y-2 text-[11px] text-slate-600 dark:border-slate-800 dark:text-[#b8bec9]">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:justify-start">
            <span className="px-1 font-semibold text-slate-800 dark:text-slate-200">Guides:</span>
            {ENGLISH_GUIDE_LINKS.map((link, idx) => (
              <a
                key={`${link.label}-${idx}`}
                href={link.href}
                className="inline-flex min-h-[36px] items-center rounded-md px-1.5 py-1 hover:text-rose-600 dark:hover:text-rose-400"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:justify-start">
            <span className="px-1 font-semibold text-slate-800 dark:text-slate-200">Languages:</span>
            <a href="/" hrefLang="en" className="inline-flex min-h-[36px] items-center rounded-md px-1.5 py-1 hover:text-rose-600 dark:hover:text-rose-400">English</a>
            {INTL_LINKS.map((link, idx) => (
              <a
                key={`${link.label}-${idx}`}
                href={link.href}
                hrefLang={link.href.replace(/[/#]/g, '')}
                className="inline-flex min-h-[36px] items-center rounded-md px-1.5 py-1 hover:text-rose-600 dark:hover:text-rose-400"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-6 text-center text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
          <p>
            &copy; {new Date().getFullYear()} QuickTok. QuickTok is an independent web utility and is not affiliated, endorsed, or partnered with TikTok Inc. or ByteDance Ltd.
          </p>
        </div>
      </div>
    </footer>
  );
};
