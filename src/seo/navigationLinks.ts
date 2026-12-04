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
  { label: 'TikTok Downloader Without Watermark', href: '/#downloader' },
  { label: 'TikTok Video Downloader HD', href: '/#downloader' },
  { label: 'TikTok Video Downloader No Watermark HD', href: '/#features' },
  { label: 'TikTok Video Downloader 4K & HD', href: '/#downloader' },
  { label: 'TikTok Video Downloader Online', href: '/#how-it-works' },
  { label: 'TikTok Downloader APK Alternative', href: '/#about' },
  { label: 'TikTok Downloader With Username', href: '/#downloader' },
  { label: 'Batch TikTok Downloader', href: '/#downloader' },
  { label: 'TikTok to MP3 Converter', href: '/#downloader' },
  { label: 'TikTok MP4 Downloader', href: '/#downloader' },
  { label: 'Download TikTok Videos on iPhone', href: '/#how-it-works' },
  { label: 'Download TikTok Videos on Android', href: '/#how-it-works' },
  { label: 'Save TikTok Videos on PC & Mac', href: '/#how-it-works' },
  { label: 'How to Download TikTok Videos', href: '/#how-it-works' },
];

export const INTL_LINKS: InternalLinkItem[] = [
  { label: 'Español', href: '/#es' },
  { label: 'Português', href: '/#pt' },
  { label: 'Français', href: '/#fr' },
  { label: 'Deutsch', href: '/#de' },
  { label: 'العربية', href: '/#ar' },
  { label: 'Bahasa Indonesia', href: '/#id' },
  { label: '日本語', href: '/#ja' },
  { label: 'Türkçe', href: '/#tr' },
  { label: 'Tiếng Việt', href: '/#vi' },
  { label: 'हिन्दी', href: '/#hi' },
  { label: '한국어', href: '/#ko' },
  { label: 'Русский', href: '/#ru' },
];

