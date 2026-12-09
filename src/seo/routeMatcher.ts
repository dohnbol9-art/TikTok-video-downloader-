export const KNOWN_LANDING_SLUGS: readonly string[] = [
  '/tiktok-downloader-without-watermark',
  '/tiktok-video-downloader-hd',
  '/tiktok-to-mp3',
  '/download-tiktok-videos-iphone',
  '/download-tiktok-videos-android',
  '/how-to-download-tiktok-videos',
  '/tiktok-mp4-downloader',
  '/batch-tiktok-downloader',
  '/save-tiktok-videos-pc',
  '/tiktok-video-downloader-with-username',
  '/tiktok-downloader-apk-alternative',
  '/es',
  '/pt',
  '/fr',
  '/de',
  '/ar',
  '/id',
  '/ja',
  '/tr',
  '/vi',
  '/hi',
  '/ko',
  '/ru',
];

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
}

export function isKnownLandingPath(pathname: string): boolean {
  const normalized = normalizePathname(pathname);
  const reqNoTrailing =
    normalized.endsWith('/') && normalized !== '/' ? normalized.slice(0, -1) : normalized;
  return KNOWN_LANDING_SLUGS.includes(reqNoTrailing);
}
