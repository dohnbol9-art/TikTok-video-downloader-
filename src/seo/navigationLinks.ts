export interface InternalLinkItem {
  label: string;
  href: string;
  description?: string;
}

export const SITE_ORIGIN = 'https://www.quicktok.online';

export const HREFLANG_LOCALES: Array<{ code: string; href: string; label: string; ogLocale: string }> = [
  { code: 'en', href: `${SITE_ORIGIN}/`, label: 'English', ogLocale: 'en_US' },
  { code: 'es', href: `${SITE_ORIGIN}/es/`, label: 'Español', ogLocale: 'es_ES' },
  { code: 'pt', href: `${SITE_ORIGIN}/pt/`, label: 'Português', ogLocale: 'pt_BR' },
  { code: 'fr', href: `${SITE_ORIGIN}/fr/`, label: 'Français', ogLocale: 'fr_FR' },
  { code: 'de', href: `${SITE_ORIGIN}/de/`, label: 'Deutsch', ogLocale: 'de_DE' },
  { code: 'ar', href: `${SITE_ORIGIN}/ar/`, label: 'العربية', ogLocale: 'ar_AR' },
  { code: 'id', href: `${SITE_ORIGIN}/id/`, label: 'Bahasa Indonesia', ogLocale: 'id_ID' },
  { code: 'ja', href: `${SITE_ORIGIN}/ja/`, label: '日本語', ogLocale: 'ja_JP' },
  { code: 'tr', href: `${SITE_ORIGIN}/tr/`, label: 'Türkçe', ogLocale: 'tr_TR' },
  { code: 'vi', href: `${SITE_ORIGIN}/vi/`, label: 'Tiếng Việt', ogLocale: 'vi_VN' },
  { code: 'hi', href: `${SITE_ORIGIN}/hi/`, label: 'हिन्दी', ogLocale: 'hi_IN' },
  { code: 'ko', href: `${SITE_ORIGIN}/ko/`, label: '한국어', ogLocale: 'ko_KR' },
  { code: 'ru', href: `${SITE_ORIGIN}/ru/`, label: 'Русский', ogLocale: 'ru_RU' },
];

export const ENGLISH_GUIDE_LINKS: InternalLinkItem[] = [
  { label: 'TikTok Watermark Remover & Clean MP4', href: '/tiktok-downloader-without-watermark' },
  { label: 'TikTok Video Downloader HD (1080p)', href: '/tiktok-video-downloader-hd' },
  { label: 'TikTok to MP3 Audio Converter', href: '/tiktok-to-mp3' },
  { label: 'TikTok MP4 Downloader', href: '/tiktok-mp4-downloader' },
  { label: 'Download TikTok Videos on Android', href: '/download-tiktok-videos-android' },
  { label: 'Download TikTok Videos on iPhone', href: '/download-tiktok-videos-iphone' },
  { label: 'Save TikTok Videos on PC & Mac', href: '/save-tiktok-videos-pc' },
  { label: 'Batch TikTok Downloader', href: '/batch-tiktok-downloader' },
  { label: 'TikTok Downloader APK Alternative', href: '/tiktok-downloader-apk-alternative' },
  { label: 'TikTok Downloader With @Username', href: '/tiktok-video-downloader-with-username' },
  { label: 'How to Download & Fix Errors', href: '/how-to-download-tiktok-videos' },
];

export const INTL_LINKS: InternalLinkItem[] = [
  { label: 'Español', href: '/es/' },
  { label: 'Português', href: '/pt/' },
  { label: 'Français', href: '/fr/' },
  { label: 'Deutsch', href: '/de/' },
  { label: 'العربية', href: '/ar/' },
  { label: 'Bahasa Indonesia', href: '/id/' },
  { label: '日本語', href: '/ja/' },
  { label: 'Türkçe', href: '/tr/' },
  { label: 'Tiếng Việt', href: '/vi/' },
  { label: 'हिन्दी', href: '/hi/' },
  { label: '한국어', href: '/ko/' },
  { label: 'Русский', href: '/ru/' },
];

export const CONSOLIDATED_REDIRECTS: Record<string, string> = {
  '/tiktok-video-downloader-online': '/',
  '/tiktok-video-downloader-no-watermark-hd': '/tiktok-downloader-without-watermark',
  '/tiktok-video-downloader-4k': '/tiktok-video-downloader-hd',
};
