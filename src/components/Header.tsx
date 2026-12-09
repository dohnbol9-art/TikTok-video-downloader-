import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Menu, X, History } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  onOpenHistory: () => void;
  historyCount: number;
}

export const Header: React.FC<HeaderProps> = ({ onOpenHistory, historyCount }) => {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full glass">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        
        {/* Zone 1: Single text element wordmark with custom emblem */}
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
            Quick<span className="text-rose-600 dark:text-rose-400">Tok</span>
          </span>
        </a>

        {/* Zone 2: 4-6 clean text navigation links */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main Navigation">
          <button
            type="button"
            onClick={() => scrollTo('downloader')}
            className="text-xs font-semibold text-slate-700 transition-colors hover:text-rose-600 dark:text-[#b8bec9] dark:hover:text-rose-400"
          >
            Downloader
          </button>
          <button
            type="button"
            onClick={() => scrollTo('how-it-works')}
            className="text-xs font-semibold text-slate-700 transition-colors hover:text-rose-600 dark:text-[#b8bec9] dark:hover:text-rose-400"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => scrollTo('features')}
            className="text-xs font-semibold text-slate-700 transition-colors hover:text-rose-600 dark:text-[#b8bec9] dark:hover:text-rose-400"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => scrollTo('faq')}
            className="text-xs font-semibold text-slate-700 transition-colors hover:text-rose-600 dark:text-[#b8bec9] dark:hover:text-rose-400"
          >
            FAQ
          </button>
          <button
            type="button"
            onClick={() => scrollTo('about')}
            className="text-xs font-semibold text-slate-700 transition-colors hover:text-rose-600 dark:text-[#b8bec9] dark:hover:text-rose-400"
          >
            About
          </button>
        </nav>

        {/* Zone 3: Primary actions */}
        <div className="flex items-center gap-1.5">
          {/* App Install Button (Hidden when running as installed PWA) */}
          <PWAInstallButton />

          {/* History Button */}
          <button
            type="button"
            onClick={onOpenHistory}
            title="Download History"
            aria-label="View local download history"
            className="relative flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-[#252a33] dark:text-[#b8bec9] dark:hover:bg-[#15181d] dark:hover:text-white"
          >
            <History className="h-4 w-4" />
            {historyCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                {historyCount > 9 ? '9+' : historyCount}
              </span>
            )}
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-all hover:bg-slate-100 dark:border-[#252a33] dark:text-[#b8bec9] dark:hover:bg-[#15181d]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden dark:border-[#252a33] dark:text-[#b8bec9]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-4 py-4 md:hidden dark:border-[#252a33] dark:bg-[#0b0d10]">
          <div className="flex flex-col space-y-3">
            <button
              type="button"
              onClick={() => scrollTo('downloader')}
              className="text-left text-sm font-medium text-slate-700 dark:text-white py-2"
            >
              Downloader
            </button>
            <button
              type="button"
              onClick={() => scrollTo('how-it-works')}
              className="text-left text-sm font-medium text-slate-700 dark:text-white py-2"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollTo('features')}
              className="text-left text-sm font-medium text-slate-700 dark:text-white py-2"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollTo('faq')}
              className="text-left text-sm font-medium text-slate-700 dark:text-white py-2"
            >
              FAQ
            </button>
            <button
              type="button"
              onClick={() => scrollTo('about')}
              className="text-left text-sm font-medium text-slate-700 dark:text-white py-2"
            >
              About QuickTok
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
