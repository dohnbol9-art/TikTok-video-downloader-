const HOST = 'www.quicktok.online';
const KEY = 'a7f4c92e81b04d6f93e2a5c871d4b90e';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const URL_LIST = [
  `https://${HOST}/`,
  `https://${HOST}/tiktok-downloader-without-watermark`,
  `https://${HOST}/tiktok-video-downloader-hd`,
  `https://${HOST}/tiktok-video-downloader-no-watermark-hd`,
  `https://${HOST}/tiktok-video-downloader-4k`,
  `https://${HOST}/tiktok-video-downloader-online`,
  `https://${HOST}/tiktok-downloader-apk-alternative`,
  `https://${HOST}/tiktok-video-downloader-with-username`,
  `https://${HOST}/batch-tiktok-downloader`,
  `https://${HOST}/tiktok-to-mp3`,
  `https://${HOST}/tiktok-mp4-downloader`,
  `https://${HOST}/download-tiktok-videos-iphone`,
  `https://${HOST}/download-tiktok-videos-android`,
  `https://${HOST}/save-tiktok-videos-pc`,
  `https://${HOST}/how-to-download-tiktok-videos`,
  `https://${HOST}/es/`,
  `https://${HOST}/pt/`,
  `https://${HOST}/fr/`,
  `https://${HOST}/de/`,
  `https://${HOST}/ar/`,
  `https://${HOST}/id/`,
  `https://${HOST}/ja/`,
  `https://${HOST}/tr/`,
  `https://${HOST}/vi/`,
  `https://${HOST}/hi/`,
  `https://${HOST}/ko/`,
  `https://${HOST}/ru/`,
];

async function submit() {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: URL_LIST,
    }),
  });
  const text = await res.text();
  console.log(`IndexNow response: HTTP ${res.status}`, text || '(accepted)');
  if (!res.ok) {
    process.exit(1);
  }
}

submit().catch((err) => {
  console.error('IndexNow submission failed:', err);
  process.exit(1);
});
