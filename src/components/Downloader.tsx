import React, { useState, useRef, useEffect, createRef } from 'react';
import { Clipboard, X, ArrowRight, Loader2, AlertCircle, List, Sparkles, CheckSquare, Square, DownloadCloud } from 'lucide-react';
import { ProcessingStatus, VideoMetadata } from '../types';
import { validateClientTikTokUrl } from '../utils/url';
import { VideoResultCard, VideoResultCardRef } from './VideoResultCard';
import { getApiEndpoint } from '../config';
import { trackAnalyticsEvent } from '../utils/analytics';
import { getDownloaderI18n } from '../seo/downloaderI18n';

interface DownloaderProps {
  lang?: string;
  onSuccessDownload: (item: {
    url: string;
    title: string;
    author: string;
    format: string;
    thumbnailUrl?: string;
  }) => void;
}

interface BatchItem {
  id: string;
  url: string;
  status: ProcessingStatus;
  metadata: VideoMetadata | null;
  error?: string;
  isSelected: boolean;
}

// Universal fetcher: Tries configured server endpoint first; falls back to direct client parser on static hosts
async function fetchTikTokVideoMetadata(targetUrl: string): Promise<{ success: boolean; data?: VideoMetadata; error?: string }> {
  // 1. Try server endpoint
  try {
    const response = await fetch(getApiEndpoint('/api/video/process'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        url: targetUrl,
        preview: true,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.data) {
        return { success: true, data: data.data };
      }
    }
  } catch {
    // Server endpoint not reachable (static host), proceed to client fallback
  }

  // 2. Client-side fallback for static hosting
  try {
    const directRes = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(targetUrl)}&hd=1`);
    if (directRes.ok) {
      const json = await directRes.json();
      if (json.code === 0 && json.data) {
        const d = json.data;
        const formats = [];
        if (d.hdplay || d.play) {
          formats.push({
            id: 'mp4_hd',
            format: 'MP4',
            quality: '1080p HD (No Watermark)',
            type: 'video' as const,
            downloadUrl: d.hdplay || d.play,
            fileSize: d.size ? `${(d.size / 1024 / 1024).toFixed(1)} MB` : undefined,
            isDirectDownloadAvailable: true,
          });
          formats.push({
            id: 'mp4_sd',
            format: 'MP4',
            quality: 'Standard Quality (Fast)',
            type: 'video' as const,
            downloadUrl: d.play,
            fileSize: d.size ? `${(d.size / 1024 / 1024).toFixed(1)} MB` : undefined,
            isDirectDownloadAvailable: true,
          });
        }
        if (d.music) {
          formats.push({
            id: 'mp3',
            format: 'MP3',
            quality: 'Original Audio (HQ)',
            type: 'audio' as const,
            downloadUrl: d.music,
            isDirectDownloadAvailable: true,
          });
        }

        const metadata: VideoMetadata = {
          id: d.id || `${Date.now()}`,
          url: targetUrl,
          title: d.title || 'TikTok Video',
          author: {
            username: d.author?.unique_id || 'user',
            nickname: d.author?.nickname || d.author?.unique_id || 'TikTok Creator',
            avatarUrl: d.author?.avatar,
          },
          thumbnailUrl: d.cover || d.origin_cover,
          durationFormatted: d.duration ? `${Math.floor(d.duration / 60)}:${(d.duration % 60).toString().padStart(2, '0')}` : undefined,
          formats,
          isDownloadReady: true,
          providerType: 'configured',
        };

        return { success: true, data: metadata };
      }
    }
  } catch {
    // Both failed
  }

  return { success: false, error: 'Service temporarily unavailable. Please try again.' };
}

export const Downloader: React.FC<DownloaderProps> = ({ lang = 'en', onSuccessDownload }) => {
  const t = getDownloaderI18n(lang);
  const [url, setUrl] = useState('');
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [batchUrls, setBatchUrls] = useState('');
  
  // Single mode states
  const [status, setStatus] = useState<ProcessingStatus>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
  
  // Batch mode states
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [isProcessingBatch, setIsBatchProcessing] = useState(false);
  const batchCardRefs = useRef<Record<string, React.RefObject<VideoResultCardRef | null>>>({});

  const [clipboardFeedback, setClipboardFeedback] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isBatchMode) {
      inputRef.current?.focus();
    } else {
      textareaRef.current?.focus();
    }
  }, [isBatchMode]);

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          if (isBatchMode) {
            setBatchUrls(prev => (prev ? prev + '\n' + text : text));
          } else {
            setUrl(text);
            validateAndProcess(text);
          }
          setClipboardFeedback(t.pastedFeedback);
          setTimeout(() => setClipboardFeedback(null), 2000);
          return;
        }
      }
      setClipboardFeedback(t.manualPasteHint);
      setTimeout(() => setClipboardFeedback(null), 3000);
    } catch {
      setClipboardFeedback(t.manualPasteHint);
      setTimeout(() => setClipboardFeedback(null), 3000);
    }
  };

  const handleClear = () => {
    if (isBatchMode) {
      setBatchUrls('');
      setBatchItems([]);
      batchCardRefs.current = {};
    } else {
      setUrl('');
      setStatus('IDLE');
      setErrorMessage('');
      setMetadata(null);
    }
    inputRef.current?.focus();
  };

  const validateAndProcess = async (targetUrl: string) => {
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      setStatus('ERROR');
      setErrorMessage(t.enterValidUrl);
      trackAnalyticsEvent('video_process_error', { mode: 'single', error_reason: 'empty_url' });
      return;
    }

    setStatus('VALIDATING');
    setErrorMessage('');
    setMetadata(null);

    const clientValidation = validateClientTikTokUrl(trimmed);
    if (!clientValidation.isValid) {
      setStatus('ERROR');
      setErrorMessage(clientValidation.error || t.enterValidUrl);
      trackAnalyticsEvent('video_process_error', { mode: 'single', error_reason: 'invalid_url' });
      return;
    }

    setStatus('PROCESSING');

    const result = await fetchTikTokVideoMetadata(clientValidation.cleanUrl);

    if (!result.success || !result.data) {
      setStatus('ERROR');
      setErrorMessage(result.error || t.serviceUnavailable);
      trackAnalyticsEvent('video_process_error', { mode: 'single', error_reason: 'provider_unavailable' });
      return;
    }

    setMetadata(result.data);
    setStatus('SUCCESS');
    trackAnalyticsEvent('video_process_success', {
      mode: 'single',
      format_count: result.data.formats.length,
    });
    
    setTimeout(() => {
      const resultEl = document.getElementById('video-download-result');
      if (resultEl) resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  };

  const handleStartBatch = async () => {
    const lines = batchUrls.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length === 0) return;

    setIsBatchProcessing(true);
    const initialItems: BatchItem[] = lines.map(u => ({
      id: Math.random().toString(36).substring(2, 9),
      url: u,
      status: 'IDLE',
      metadata: null,
      isSelected: true,
    }));
    setBatchItems(initialItems);

    // Process in smaller chunks to avoid overwhelming the client/server and keep it "fast"
    const CHUNK_SIZE = 3;
    for (let i = 0; i < initialItems.length; i += CHUNK_SIZE) {
      const chunk = initialItems.slice(i, i + CHUNK_SIZE);
      
      await Promise.all(chunk.map(async (item) => {
        setBatchItems(prev => prev.map(it => it.id === item.id ? { ...it, status: 'PROCESSING' } : it));

        const validation = validateClientTikTokUrl(item.url);
        if (!validation.isValid) {
          setBatchItems(prev => prev.map(it => it.id === item.id ? { ...it, status: 'ERROR', error: validation.error } : it));
          trackAnalyticsEvent('video_process_error', { mode: 'batch', error_reason: 'invalid_url' });
          return;
        }

        const result = await fetchTikTokVideoMetadata(validation.cleanUrl);
        if (result.success && result.data) {
          batchCardRefs.current[item.id] = createRef<VideoResultCardRef>();
          setBatchItems(prev => prev.map(it => it.id === item.id ? { ...it, status: 'SUCCESS', metadata: result.data! } : it));
          trackAnalyticsEvent('video_process_success', {
            mode: 'batch',
            format_count: result.data.formats.length,
          });
        } else {
          setBatchItems(prev => prev.map(it => it.id === item.id ? { ...it, status: 'ERROR', error: result.error || 'Failed' } : it));
          trackAnalyticsEvent('video_process_error', { mode: 'batch', error_reason: 'provider_unavailable' });
        }
      }));

      // Small delay between chunks
      if (i + CHUNK_SIZE < initialItems.length) {
        await new Promise(r => setTimeout(r, 300));
      }
    }
    setIsBatchProcessing(false);
  };

  const toggleItemSelection = (id: string) => {
    setBatchItems(prev => prev.map(item => item.id === id ? { ...item, isSelected: !item.isSelected } : item));
  };

  const toggleSelectAll = () => {
    const allSelected = batchItems.every(item => item.isSelected);
    setBatchItems(prev => prev.map(item => ({ ...item, isSelected: !allSelected })));
  };

  const handleDownloadAll = async () => {
    const selectedItems = batchItems.filter(item => item.isSelected && item.status === 'SUCCESS' && item.metadata);
    for (const item of selectedItems) {
      const ref = batchCardRefs.current[item.id]?.current;
      if (ref) {
        ref.triggerDownload();
        // Pause briefly between triggering downloads to avoid browser spam protection
        await new Promise(r => setTimeout(r, 800));
      }
    }
  };

  const successfulItems = batchItems.filter(i => i.status === 'SUCCESS').length;

  return (
    <section id="downloader" className="mx-auto max-w-4xl px-4 py-2 sm:px-6">
      {/* Mode Switcher */}
      <div className="mb-3 flex gap-2" role="tablist" aria-label="Downloader Mode">
        <button
          type="button"
          role="tab"
          aria-selected={!isBatchMode}
          onClick={() => setIsBatchMode(false)}
          className={`flex-1 rounded-lg py-2.5 text-xs sm:text-sm font-bold transition-all min-h-[44px] ${!isBatchMode ? 'bg-rose-600 text-white shadow-md' : 'bg-white text-slate-700 border border-slate-200 dark:bg-[#15181d] dark:border-[#252a33] dark:text-[#b8bec9]'}`}
        >
          {t.singleLink}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isBatchMode}
          onClick={() => setIsBatchMode(true)}
          className={`flex-1 rounded-lg py-2.5 text-xs sm:text-sm font-bold transition-all min-h-[44px] ${isBatchMode ? 'bg-rose-600 text-white shadow-md' : 'bg-white text-slate-700 border border-slate-200 dark:bg-[#15181d] dark:border-[#252a33] dark:text-[#b8bec9]'}`}
        >
          {t.batchMode}
        </button>
      </div>

      {/* Main Downloader Card */}
      <div className="relative rounded-xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/30 sm:p-5 dark:border-slate-800 dark:bg-[#15181d] dark:shadow-none">
        
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider dark:text-slate-200">
            {isBatchMode ? t.batchLabel : t.pasteLabel}
          </span>
          <span className="text-[10px] sm:text-xs text-rose-700 font-bold flex items-center gap-1 bg-rose-50 dark:bg-rose-950 px-2.5 py-1 rounded-full dark:text-rose-300">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {t.hdReady}
          </span>
        </div>

        {/* Input Area */}
        <div className="relative flex flex-col gap-2">
          {!isBatchMode ? (
            <div className="relative flex-1">
              <input
                ref={inputRef}
                type="url"
                aria-label="TikTok video URL"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && validateAndProcess(url)}
                placeholder="https://www.tiktok.com/@user/video/..."
                disabled={status === 'VALIDATING' || status === 'PROCESSING'}
                className="w-full rounded-lg border-2 border-slate-200 bg-white px-3 py-2.5 text-xs sm:text-sm font-medium text-slate-900 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-rose-500/5 dark:border-[#252a33] dark:bg-[#0b0d10] dark:text-white dark:focus:border-rose-500 dark:focus:bg-[#0b0d10] dark:focus:text-white"
              />
              <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
                {url && (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label={t.clearLabel}
                    className="flex h-9 w-9 min-h-[36px] min-w-[36px] items-center justify-center text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handlePaste}
                  aria-label={t.pasteButton}
                  className="flex h-9 min-h-[36px] items-center gap-1.5 rounded-md px-3 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                >
                  <Clipboard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{t.pasteButton}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="relative">
              <textarea
                ref={textareaRef}
                aria-label="Multiple TikTok video URLs, one per line"
                value={batchUrls}
                onChange={(e) => setBatchUrls(e.target.value)}
                placeholder="https://www.tiktok.com/@user/video/123...&#10;https://vm.tiktok.com/XYZ..."
                rows={3}
                disabled={isProcessingBatch}
                className="w-full rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-rose-500/5 dark:border-[#252a33] dark:bg-[#0b0d10] dark:text-white dark:focus:border-rose-500 dark:focus:bg-[#0b0d10] dark:focus:text-white"
              />
              <div className="mt-1 flex justify-end gap-2">
                <button type="button" onClick={handleClear} aria-label={t.clearAllLabel} className="inline-flex min-h-[40px] items-center px-2 text-xs font-bold text-slate-700 hover:text-rose-600 dark:text-slate-200">{t.clearAllLabel}</button>
                <button type="button" onClick={handlePaste} aria-label={t.pasteButton} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 text-xs font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400"><Clipboard className="h-3.5 w-3.5" aria-hidden="true" /> {t.pasteButton}</button>
              </div>
            </div>
          )}

          {clipboardFeedback && (
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300" role="status">
              {clipboardFeedback}
            </p>
          )}

          <button
            type="button"
            onClick={isBatchMode ? handleStartBatch : () => validateAndProcess(url)}
            disabled={isProcessingBatch || (status === 'PROCESSING') || (!isBatchMode && !url.trim()) || (isBatchMode && !batchUrls.trim())}
            aria-label={isBatchMode ? t.processLinks : t.downloadNow}
            className="flex h-11 sm:h-12 min-h-[44px] items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-rose-600 to-rose-500 px-6 text-xs sm:text-sm font-bold text-white shadow-md shadow-rose-500/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed"
          >
            {isProcessingBatch || status === 'PROCESSING' || status === 'VALIDATING' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{isBatchMode ? t.processing : t.searching}</span>
              </>
            ) : (
              <>
                <span>{isBatchMode ? t.processLinks : t.downloadNow}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>

        {/* Feedback / Error */}
        {!isBatchMode && status === 'ERROR' && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-[11px] sm:text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="font-semibold">{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Batch Results List */}
      {isBatchMode && batchItems.length > 0 && (
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[10px] sm:text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <List className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              {t.queueLabel} ({successfulItems}/{batchItems.length})
            </h2>
            
            {!isProcessingBatch && successfulItems > 0 && (
              <div className="flex flex-wrap gap-2 justify-end">
                <button 
                  type="button"
                  onClick={toggleSelectAll}
                  aria-label={batchItems.every(i => i.isSelected) ? t.deselect : t.selectAll}
                  className="inline-flex min-h-[36px] items-center rounded-md px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                >
                  {batchItems.every(i => i.isSelected) ? t.deselect : t.selectAll}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadAll}
                  aria-label={t.oneClickDownload}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1 text-xs font-bold text-white shadow-md shadow-rose-500/20 hover:bg-rose-700 transition-all"
                >
                  <DownloadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.oneClickDownload}
                </button>
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 gap-3">
            {batchItems.map((item) => (
              <div key={item.id} className="relative">
                {item.status === 'SUCCESS' && item.metadata ? (
                  <div className="flex flex-col gap-1.5">
                    <div className="absolute left-1.5 top-3 z-10">
                      <button 
                        type="button"
                        onClick={() => toggleItemSelection(item.id)}
                        aria-label={item.isSelected ? t.deselect : t.selectAll}
                        className="flex min-h-[36px] min-w-[36px] items-center justify-center p-1.5 rounded bg-white/95 dark:bg-slate-900/95 shadow-sm border border-slate-200 dark:border-slate-800"
                      >
                        {item.isSelected ? <CheckSquare className="h-4 w-4 text-rose-600" /> : <Square className="h-4 w-4 text-slate-600 dark:text-slate-300" />}
                      </button>
                    </div>
                    <div className={item.isSelected ? '' : 'opacity-60 grayscale-[30%]'}>
                      <VideoResultCard
                        ref={batchCardRefs.current[item.id]}
                        lang={lang}
                        metadata={item.metadata}
                        onDownloadComplete={(f) => onSuccessDownload({ url: item.url, title: item.metadata!.title, author: item.metadata!.author.username, format: f, thumbnailUrl: item.metadata!.thumbnailUrl })}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-slate-200 bg-white p-2 sm:p-3 dark:border-[#252a33] dark:bg-[#15181d]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 overflow-hidden">
                        {item.status === 'PROCESSING' ? (
                          <Loader2 className="h-4 w-4 animate-spin text-rose-600 dark:text-rose-400" />
                        ) : item.status === 'ERROR' ? (
                          <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                        ) : (
                          <div className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                        )}
                        <span className="truncate text-[9px] sm:text-[10px] font-mono text-slate-600 dark:text-slate-300">
                          {item.url}
                        </span>
                      </div>
                      {item.status === 'ERROR' && (
                        <span className="text-[8px] sm:text-[9px] font-bold text-rose-600 dark:text-rose-400 uppercase">{item.error || t.failedLabel}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Single Result */}
      {!isBatchMode && status === 'SUCCESS' && metadata && (
        <div id="video-download-result" className="mt-6">
          <VideoResultCard
            lang={lang}
            metadata={metadata}
            onDownloadComplete={(format) => {
              onSuccessDownload({
                url: metadata.url,
                title: metadata.title,
                author: metadata.author.nickname || metadata.author.username,
                format,
                thumbnailUrl: metadata.thumbnailUrl,
              });
            }}
          />
        </div>
      )}
    </section>
  );
};
