import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { VideoMetadata, DownloadProgressState } from '../types';
import {
  Download,
  Music,
  Video,
  User,
  Clock,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Share2,
  Smartphone,
  ChevronDown,
  Sparkles,
  ExternalLink,
  Zap,
  Image as ImageIcon,
} from 'lucide-react';
import { getApiEndpoint } from '../config';
import { trackAnalyticsEvent } from '../utils/analytics';
import { getDownloaderI18n } from '../seo/downloaderI18n';

interface VideoResultCardProps {
  metadata: VideoMetadata;
  lang?: string;
  onDownloadComplete: (format: string) => void;
}

export interface VideoResultCardRef {
  triggerDownload: () => void;
}

export const VideoResultCard = forwardRef<VideoResultCardRef, VideoResultCardProps>(({
  metadata,
  lang = 'en',
  onDownloadComplete,
}, ref) => {
  const t = getDownloaderI18n(lang);
  const [activeDownloadId, setActiveDownloadId] = useState<string | null>(null);
  const [downloadState, setDownloadState] = useState<DownloadProgressState>('idle');
  const [downloadPercent, setDownloadPercent] = useState<number>(0);
  const [downloadBytesText, setDownloadBytesText] = useState<string>('');
  const [downloadSpeedText, setDownloadSpeedText] = useState<string>('');
  const [downloadStatusText, setDownloadStatusText] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPhoneGuide, setShowPhoneGuide] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  useImperativeHandle(ref, () => ({
    triggerDownload: () => {
      const primary = metadata.formats.find(f => f.id === 'mp4_hd' || f.id === 'mp4_sd') || metadata.formats[0];
      if (primary) {
        startDownload(primary.id, primary.downloadUrl, primary.format.toLowerCase());
      }
    }
  }));

  // Helper to proxy external images through our server to bypass referrer/hotlinking blocks
  const getProxyUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('/') || url.startsWith('blob:')) return url;
    return `${getApiEndpoint('/api/video/proxy-image')}?url=${encodeURIComponent(url)}`;
  };

  // Helper to trigger direct browser download from high-speed media CDN
  const triggerDirectDownload = (mediaUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = mediaUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // In-session or direct stream fetcher with strict media MIME validation
  const fetchStreamResponse = async (streamEndpoint: string, directUrl?: string) => {
    // 1. Try server stream endpoint
    if (streamEndpoint && !streamEndpoint.startsWith('data:')) {
      try {
        const res = await fetch(streamEndpoint);
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        // Guard: Discard HTML responses (e.g. Vercel SPA rewrite fallback)
        if (
          res.ok &&
          !contentType.includes('text/html') &&
          !contentType.includes('application/json') &&
          (contentType.includes('video') || contentType.includes('audio') || contentType.includes('octet-stream'))
        ) {
          return res;
        }
      } catch {
        // Server stream endpoint failed
      }
    }

    // 2. Try direct CDN URL
    if (directUrl) {
      try {
        const directRes = await fetch(directUrl);
        const contentType = (directRes.headers.get('content-type') || '').toLowerCase();
        if (
          directRes.ok &&
          !contentType.includes('text/html') &&
          !contentType.includes('application/json')
        ) {
          return directRes;
        }
      } catch {
        // Direct fetch blocked by CORS
      }
    }

    throw new Error('DIRECT_FALLBACK_REQUIRED');
  };

  // Real-time chunked stream downloader with accurate byte tracking and percentage animation
  const startDownload = async (formatId: string, downloadUrl?: string, extension = 'mp4') => {
    if (!downloadUrl && !metadata.isDownloadReady) {
      setErrorMessage('Direct media stream provider is not configured. Please see server configuration.');
      trackAnalyticsEvent('download_error', {
        format: extension.toUpperCase(),
        error_reason: 'unconfigured_provider',
      });
      return;
    }

    trackAnalyticsEvent('download_start', {
      format: extension.toUpperCase(),
      format_id: formatId,
    });

    setActiveDownloadId(formatId);
    setDownloadState('preparing');
    setDownloadPercent(0);
    setDownloadBytesText('');
    setDownloadSpeedText('');
    setDownloadStatusText('Connecting to high-speed media server...');
    setErrorMessage(null);

    const safeFilename = `quicktok_${(metadata.author.username || 'video').replace(/[^a-zA-Z0-9_-]/g, '_')}_${metadata.id || Date.now()}.${extension}`;

    try {
      setDownloadState('processing');
      setDownloadStatusText('Handshaking stream...');

      const streamEndpoint = `${getApiEndpoint('/api/video/download')}?url=${encodeURIComponent(downloadUrl || '')}&id=${metadata.id}&format=${extension}&filename=${encodeURIComponent(safeFilename)}`;

      setDownloadState('downloading');
      setDownloadStatusText('Streaming high quality media...');

      let res: Response;
      try {
        res = await fetchStreamResponse(streamEndpoint, downloadUrl);
      } catch {
        // If in-browser fetch is blocked (CORS / static rewrite), trigger direct browser download of the full video file!
        if (downloadUrl) {
          triggerDirectDownload(downloadUrl, safeFilename);
          setDownloadPercent(100);
          setDownloadStatusText('100% Complete · Full HD Video downloading from CDN!');
          setDownloadState('completed');
          trackAnalyticsEvent('download_complete', {
            format: extension.toUpperCase(),
            delivery: 'direct_cdn',
          });
          onDownloadComplete(extension.toUpperCase());
          return;
        }
        throw new Error('Unable to retrieve media stream.');
      }

      const contentLengthHeader = res.headers.get('content-length');
      const totalBytes = contentLengthHeader ? parseInt(contentLengthHeader, 10) : 0;
      let receivedBytes = 0;
      const chunks: Uint8Array[] = [];
      const startTime = Date.now();

      // Read real-time stream chunks with percentage animation
      if (res.body) {
        const reader = res.body.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            receivedBytes += value.length;
            const elapsedSec = Math.max((Date.now() - startTime) / 1000, 0.1);
            const speedMBps = (receivedBytes / 1024 / 1024 / elapsedSec).toFixed(1);

            if (totalBytes > 0) {
              const pct = Math.min(Math.round((receivedBytes / totalBytes) * 100), 99);
              setDownloadPercent(pct);
              setDownloadBytesText(`${(receivedBytes / 1024 / 1024).toFixed(1)} MB / ${(totalBytes / 1024 / 1024).toFixed(1)} MB`);
              setDownloadSpeedText(`${speedMBps} MB/s`);
              setDownloadStatusText(`Downloading ${extension.toUpperCase()} (${pct}%)`);
            } else {
              setDownloadPercent((prev) => Math.min(prev + 5, 95));
              setDownloadBytesText(`${(receivedBytes / 1024 / 1024).toFixed(1)} MB`);
              setDownloadSpeedText(`${speedMBps} MB/s`);
              setDownloadStatusText(`Buffering Media (${(receivedBytes / 1024 / 1024).toFixed(1)} MB)`);
            }
          }
        }
      }

      // Critical Guard: Genuine video streams are never under 30 KB!
      // If receivedBytes is under 30 KB, this was an HTML error page (e.g. 4.7 KB index.html).
      // Discard and trigger direct full-size media download!
      if (receivedBytes < 30000 && downloadUrl) {
        triggerDirectDownload(downloadUrl, safeFilename);
        setDownloadPercent(100);
        setDownloadStatusText('100% Complete · Full HD Video downloading from CDN!');
        setDownloadState('completed');
        trackAnalyticsEvent('download_complete', {
          format: extension.toUpperCase(),
          delivery: 'direct_cdn_fallback',
        });
        onDownloadComplete(extension.toUpperCase());
        return;
      }

      setDownloadPercent(100);
      setDownloadStatusText('Finalizing video file...');

      // Enforce true binary media MIME type
      const mime = extension === 'mp3' ? 'audio/mpeg' : (extension === 'jpg' || extension === 'jpeg') ? 'image/jpeg' : 'video/mp4';
      const cleanBlob = new Blob(chunks as BlobPart[], { type: mime });

      // Create local object URL for instant file download
      const objectUrl = window.URL.createObjectURL(cleanBlob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.setAttribute('download', safeFilename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up object URL
      setTimeout(() => window.URL.revokeObjectURL(objectUrl), 10000);

      setDownloadState('completed');
      setDownloadStatusText('100% Complete · Video saved to device!');
      trackAnalyticsEvent('download_complete', {
        format: extension.toUpperCase(),
        delivery: 'stream_blob',
      });
      onDownloadComplete(extension.toUpperCase());

      setTimeout(() => {
        setDownloadState('idle');
        setActiveDownloadId(null);
        setDownloadPercent(0);
        setDownloadBytesText('');
        setDownloadSpeedText('');
        setDownloadStatusText('');
      }, 4000);
    } catch (err: unknown) {
      setDownloadState('failed');
      const msg = err instanceof Error ? err.message : 'Download failed. Please try again.';
      setErrorMessage(msg);
      trackAnalyticsEvent('download_error', {
        format: extension.toUpperCase(),
        error_reason: 'stream_failed',
      });
      setTimeout(() => {
        setDownloadState('idle');
        setActiveDownloadId(null);
        setDownloadPercent(0);
        setDownloadBytesText('');
        setDownloadSpeedText('');
        setDownloadStatusText('');
      }, 5000);
    }
  };

  // Mobile Web Share API: Triggers native iOS / Android "Save Video" straight into Photos / Gallery
  const saveToPhoneGallery = async (downloadUrl?: string) => {
    if (!downloadUrl) return;
    trackAnalyticsEvent('download_start', { format: 'MP4', format_id: 'phone_gallery' });
    setIsSharing(true);
    setErrorMessage(null);
    setDownloadPercent(0);
    setDownloadStatusText('Buffering video for Phone Gallery...');

    try {
      const safeFilename = `quicktok_${(metadata.author.username || 'video').replace(/[^a-zA-Z0-9_-]/g, '_')}_${metadata.id || Date.now()}.mp4`;
      const streamEndpoint = `${getApiEndpoint('/api/video/download')}?url=${encodeURIComponent(downloadUrl)}&id=${metadata.id}&format=mp4&filename=${encodeURIComponent(safeFilename)}`;

      let res: Response;
      try {
        res = await fetchStreamResponse(streamEndpoint, downloadUrl);
      } catch {
        triggerDirectDownload(downloadUrl, safeFilename);
        setDownloadPercent(100);
        setDownloadStatusText('100% Complete · Saved to device!');
        setShowPhoneGuide(true);
        trackAnalyticsEvent('download_complete', { format: 'MP4', delivery: 'phone_gallery_direct' });
        onDownloadComplete('MP4 (Phone Gallery)');
        return;
      }

      const contentLengthHeader = res.headers.get('content-length');
      const totalBytes = contentLengthHeader ? parseInt(contentLengthHeader, 10) : 0;
      let receivedBytes = 0;
      const chunks: Uint8Array[] = [];

      if (res.body) {
        const reader = res.body.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            receivedBytes += value.length;
            if (totalBytes > 0) {
              const pct = Math.min(Math.round((receivedBytes / totalBytes) * 100), 99);
              setDownloadPercent(pct);
              setDownloadStatusText(`Buffering for Photos (${pct}%)`);
            }
          }
        }
      }

      if (receivedBytes < 30000 && downloadUrl) {
        triggerDirectDownload(downloadUrl, safeFilename);
        setDownloadPercent(100);
        setDownloadStatusText('100% Complete · Saved to device!');
        setShowPhoneGuide(true);
        trackAnalyticsEvent('download_complete', { format: 'MP4', delivery: 'phone_gallery_fallback' });
        onDownloadComplete('MP4 (Phone Gallery)');
        return;
      }

      setDownloadPercent(100);
      const blob = new Blob(chunks as BlobPart[], { type: 'video/mp4' });

      // Verify binary
      if (blob.type.includes('text/html')) {
        throw new Error('Could not retrieve video stream.');
      }

      const file = new File([blob], safeFilename, { type: 'video/mp4' });

      // If Web Share API supports file sharing (iOS Safari & Android Chrome)
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: metadata.title || 'TikTok Video',
          text: `Saved with QuickTok`,
        });
        trackAnalyticsEvent('download_complete', { format: 'MP4', delivery: 'phone_gallery_share' });
        onDownloadComplete('MP4 (Phone Gallery)');
      } else {
        // Fallback: direct blob download and show visual gallery instructions
        const objectUrl = window.URL.createObjectURL(new Blob([blob], { type: 'video/mp4' }));
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = safeFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => window.URL.revokeObjectURL(objectUrl), 10000);
        setShowPhoneGuide(true);
        trackAnalyticsEvent('download_complete', { format: 'MP4', delivery: 'phone_gallery_blob' });
        onDownloadComplete('MP4 (Saved)');
      }
    } catch (err: unknown) {
      if ((err as Error)?.name !== 'AbortError') {
        setShowPhoneGuide(true);
        trackAnalyticsEvent('download_error', { format: 'MP4', error_reason: 'phone_gallery_fallback' });
      }
    } finally {
      setIsSharing(false);
      setDownloadStatusText('');
      setDownloadPercent(0);
    }
  };

  const primaryVideoFormat = metadata.formats.find((f) => f.type === 'video');

  return (
    <div className="overflow-hidden rounded-xl border border-rose-500/10 bg-white shadow-lg shadow-rose-500/5 transition-all dark:border-rose-500/10 dark:bg-[#15181d]">
      {/* Video Content Header */}
      <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-start sm:p-4">
        {/* Video Thumbnail */}
        <div className="relative aspect-[9/16] w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100 shadow-inner sm:w-28 dark:bg-slate-800">
          {metadata.thumbnailUrl ? (
            <img
              src={getProxyUrl(metadata.thumbnailUrl)}
              alt={metadata.title ? `${metadata.title} TikTok video thumbnail` : 'TikTok video thumbnail'}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <Video className="h-6 w-6" />
            </div>
          )}

          {metadata.durationFormatted && (
            <div className="absolute right-1 bottom-1 flex items-center gap-1 rounded bg-black/70 px-1 py-0.5 text-[9px] font-semibold text-white backdrop-blur-xs">
              <Clock className="h-2.5 w-2.5" />
              <span>{metadata.durationFormatted}</span>
            </div>
          )}
        </div>

        {/* Video Info and Actions */}
        <div className="flex flex-1 flex-col justify-between space-y-2">
          <div>
            {/* Creator handle */}
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              {metadata.author.avatarUrl ? (
                <img
                  src={getProxyUrl(metadata.author.avatarUrl)}
                  alt={`${metadata.author.nickname || metadata.author.username} avatar`}
                  loading="lazy"
                  decoding="async"
                  className="h-5 w-5 rounded-full object-cover border border-rose-100 dark:border-slate-700"
                />
              ) : (
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
                  <User className="h-3 w-3" />
                </div>
              )}
              <span className="font-bold text-slate-900 dark:text-white">
                {metadata.author.nickname || metadata.author.username}
              </span>
              <span className="text-[10px] text-slate-600 dark:text-slate-300">
                @{metadata.author.username}
              </span>
            </div>

            {/* Video Caption */}
            <h2 className="mt-1 text-[11px] font-semibold text-slate-900 line-clamp-2 sm:text-xs dark:text-white leading-snug">
              {metadata.title || 'TikTok Video (High Definition)'}
            </h2>
          </div>

          {/* Formats and Download Buttons */}
          <div className="space-y-2 pt-2 border-t border-slate-50 dark:border-slate-800/50">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-[9px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                <Sparkles className="h-2.5 w-2.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                <span>{t.mediaFormats}</span>
              </span>
              <button
                type="button"
                onClick={() => setShowPhoneGuide((prev) => !prev)}
                aria-label={t.galleryGuide}
                aria-expanded={showPhoneGuide}
                className="inline-flex min-h-[36px] items-center gap-1 text-[10px] sm:text-xs font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 px-2 py-1 rounded"
              >
                <Smartphone className="h-3 w-3" aria-hidden="true" />
                <span>{t.galleryGuide}</span>
                <ChevronDown className={`h-3 w-3 transition-transform ${showPhoneGuide ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </div>

            {/* Real-time Percentage & Progress Animation Card */}
            {downloadState !== 'idle' && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 shadow-sm dark:border-rose-900 dark:bg-rose-950">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    {downloadState === 'completed' ? (
                      <CheckCircle className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Loader2 className="h-4 w-4 animate-spin text-rose-500" />
                    )}
                    <span className="font-bold text-slate-900 dark:text-white">
                      {downloadStatusText || `Downloading: ${downloadPercent}%`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {downloadSpeedText && (
                      <span className="flex items-center gap-1 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-900 dark:text-rose-300">
                        <Zap className="h-3 w-3" />
                        {downloadSpeedText}
                      </span>
                    )}
                    <span className="font-mono text-sm font-black text-rose-600 dark:text-rose-400">
                      {downloadPercent}%
                    </span>
                  </div>
                </div>

                {/* Animated Gradient Progress Bar */}
                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 via-rose-600 to-amber-400 transition-all duration-150 ease-out shadow-xs"
                    style={{ width: `${Math.max(downloadPercent, 4)}%` }}
                  />
                </div>

                {downloadBytesText && (
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Transfer: {downloadBytesText}</span>
                    <span>HD Clean Audio & Video</span>
                  </div>
                )}
              </div>
            )}

            {/* Download Option Buttons */}
            {metadata.formats && metadata.formats.length > 0 ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {metadata.formats.map((format) => {
                  const isDownloading = activeDownloadId === format.id && downloadState !== 'idle';
                  const isHD = format.id === 'mp4_hd' || format.quality.includes('HD');

                  return (
                    <div
                      key={format.id}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 transition-all ${
                        isHD
                          ? 'border-rose-400 bg-rose-50/70 shadow-sm dark:border-rose-800 dark:bg-rose-950'
                          : 'border-slate-200 bg-slate-50/70 dark:border-[#252a33] dark:bg-[#0b0d10]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                              isHD
                                ? 'bg-rose-500 text-white'
                                : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {format.type === 'audio' ? <Music className="h-4 w-4" /> : format.type === 'image' ? <ImageIcon className="h-4 w-4" /> : <Video className="h-4 w-4" />}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white">{format.quality}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {format.format} {format.fileSize ? `· ${format.fileSize}` : ''}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => startDownload(format.id, format.downloadUrl, format.format.toLowerCase())}
                          disabled={isDownloading}
                          aria-label={`${t.downloadBtn} ${format.quality} ${format.format}`}
                          className={`flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold shadow-xs transition-all ${
                            isHD
                              ? 'bg-rose-600 text-white hover:bg-rose-700 shadow-rose-500/25 ring-2 ring-rose-500/20'
                              : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200'
                          } disabled:cursor-wait disabled:opacity-75`}
                        >
                          {isDownloading ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              <span>{downloadPercent > 0 ? `${downloadPercent}%` : t.savingBtn}</span>
                            </>
                          ) : (
                            <>
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.downloadBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Direct 1-Tap Save to Phone Gallery Button */}
                {primaryVideoFormat && (
                  <div className="sm:col-span-2 rounded-xl border border-rose-300 bg-gradient-to-r from-rose-500/10 via-rose-500/5 to-amber-500/10 p-3.5 dark:border-rose-900 dark:from-[#15181d] dark:to-[#0b0d10]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600 text-white">
                          <Smartphone className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {t.saveToGalleryHeading}
                          </p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300">
                            {t.saveToGalleryDesc}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveToPhoneGallery(primaryVideoFormat.downloadUrl)}
                          disabled={isSharing}
                          aria-label={t.saveToGalleryBtn}
                          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-rose-700 disabled:opacity-75"
                        >
                          {isSharing ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              <span>{downloadPercent > 0 ? `${downloadPercent}%` : t.preparingVideo}</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.saveToGalleryBtn}</span>
                            </>
                          )}
                        </button>

                        {/* Direct fallback link */}
                        {primaryVideoFormat.downloadUrl && (
                          <a
                            href={primaryVideoFormat.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Direct stream link"
                            aria-label="Open direct media stream in new window"
                            className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div>
                    <p className="font-semibold">Media Stream Extraction</p>
                    <p className="mt-0.5 text-slate-600 dark:text-slate-300">Processing media stream...</p>
                  </div>
                </div>
              </div>
            )}

            {/* Step-by-Step Instructions for Phone Gallery */}
            {showPhoneGuide && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 space-y-2.5">
                <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  {t.howToSaveGallery}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] leading-relaxed">
                  <div className="rounded-lg bg-white p-3 border border-slate-200 dark:bg-slate-900 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-white">{t.iosTitle}</p>
                    <ol className="mt-1.5 list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-400">
                      <li>
                        Tap <strong>Save to Phone Gallery</strong> (or Download).
                      </li>
                      <li>
                        When the share sheet appears, tap <strong>&quot;Save Video&quot;</strong>.
                      </li>
                      <li>
                        The video is saved in your <strong>Photos (Camera Roll)</strong> app!
                      </li>
                    </ol>
                  </div>

                  <div className="rounded-lg bg-white p-3 border border-slate-200 dark:bg-slate-900 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-white">{t.androidTitle}</p>
                    <ol className="mt-1.5 list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-400">
                      <li>
                        Tap <strong>Download</strong> or <strong>Save to Phone Gallery</strong>.
                      </li>
                      <li>The genuine .MP4 file downloads directly into your device.</li>
                      <li>
                        Open your <strong>Gallery</strong> or <strong>Google Photos</strong> app — the video appears
                        right in your Downloads album!
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950 dark:border-rose-900 dark:text-rose-300">
                {errorMessage}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
