import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { LANDING_PAGES, findLandingPageByPath } from './src/seo/landingPages.ts';
import { renderLandingPageHtml } from './src/seo/htmlGenerator.ts';

function expressApiPlugin(): Plugin {
  return {
    name: 'express-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url && req.url.startsWith('/api')) {
          try {
            const { app } = await import('./server/app.ts');
            return (app as any)(req, res, next);
          } catch (err) {
            console.error('Failed to handle /api request via Express:', err);
            return next(err);
          }
        }
        next();
      });
    },
  };
}

function seoStaticPagesPlugin(): Plugin {
  const rootDir = path.resolve(import.meta.dirname || '.');

  return {
    name: 'seo-static-pages-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' || !req.url) return next();
        const urlPath = req.url.split('?')[0];
        if (
          urlPath === '/' ||
          urlPath.startsWith('/api') ||
          urlPath.startsWith('/src') ||
          urlPath.startsWith('/@') ||
          urlPath.startsWith('/node_modules') ||
          /\.(js|css|png|jpg|jpeg|svg|ico|xml|txt|webmanifest|json|map|woff2?)$/i.test(urlPath)
        ) {
          return next();
        }

        const matchedPage = findLandingPageByPath(urlPath);
        if (!matchedPage) return next();

        try {
          const baseHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf-8');
          const pageHtml = renderLandingPageHtml(baseHtml, matchedPage);
          const transformed = await server.transformIndexHtml(req.url, pageHtml);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(transformed);
          return;
        } catch (err) {
          console.error('Failed to render SEO dev page:', err);
          return next(err);
        }
      });
    },
    closeBundle() {
      const distDir = path.join(rootDir, 'dist');
      const indexHtmlPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;

      const builtBaseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
      for (const page of LANDING_PAGES) {
        const outFile = path.join(distDir, page.outputPath);
        fs.mkdirSync(path.dirname(outFile), { recursive: true });
        const pageHtml = renderLandingPageHtml(builtBaseHtml, page);
        fs.writeFileSync(outFile, pageHtml, 'utf-8');

        // Write dual static format (both flat .html and folder/index.html) for universal hosting
        if (page.outputPath.endsWith('.html') && !page.outputPath.endsWith('/index.html')) {
          const dirOut = path.join(distDir, page.outputPath.replace(/\.html$/, ''), 'index.html');
          fs.mkdirSync(path.dirname(dirOut), { recursive: true });
          fs.writeFileSync(dirOut, pageHtml, 'utf-8');
        } else if (page.outputPath.endsWith('/index.html')) {
          const flatOut = path.join(distDir, `${page.outputPath.replace(/\/index\.html$/, '')}.html`);
          fs.writeFileSync(flatOut, pageHtml, 'utf-8');
        }
      }
      console.log(`Generated ${LANDING_PAGES.length} static SEO landing pages in dist/ (with dual static paths)`);
    },
  };
}

export default defineConfig(({ command }) => {
  return {
    base: '/',
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,
        manifest: false,
        includeAssets: [
          'favicon.ico',
          'favicon-16x16.png',
          'favicon-32x32.png',
          'favicon-48x48.png',
          'apple-touch-icon.png',
          'icon-192x192.png',
          'icon-512x512.png',
          'site.webmanifest',
        ],
        workbox: {
          globPatterns: ['**/*.{js,css,ico,png,webp,svg,woff,woff2}'],
          globIgnores: ['**/assets/aistudio/**', '**/quicktok-tiktok-downloader-preview.jpg'],
          navigateFallback: null,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          runtimeCaching: [
            {
              urlPattern: /^https?:\/\/[^/]+\/$/,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'quicktok-home-shell',
                networkTimeoutSeconds: 3,
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      seoStaticPagesPlugin(),
      ...(command === 'serve' ? [expressApiPlugin()] : []),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname || '.', '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          entryFileNames: 'assets/index.js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: (assetInfo) => {
            const name = assetInfo.name || '';
            if (name.endsWith('.css')) {
              return 'assets/index.css';
            }
            return 'assets/[name]-[hash][extname]';
          },
          manualChunks(id) {
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'vendor-icons';
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
