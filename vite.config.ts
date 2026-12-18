
import { defineConfig } from 'vitest/config'
import { resolve } from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import react from '@vitejs/plugin-react'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

const CSP =
  [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com https://mc.yandex.ru https://mc.yandex.com https://yandex.ru",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' https://*.supabase.co https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://stats.g.doubleclick.net https://www.google.com https://*.googletagmanager.com https://mc.yandex.ru https://mc.yandex.com https://yandex.ru https://router.project-osrm.org https://api.opentopodata.org https://api.exchangerate-api.com https://api.open-meteo.com https://*.tile.openstreetmap.org https://server.arcgisonline.com",
    "media-src 'self' blob: https:",
    "worker-src 'self' blob:",
    "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com https://maps.google.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join('; ')

function injectSecurityMeta() {
  return {
    name: 'inject-security-meta',
    apply: 'build',
    closeBundle() {
      const distDir = resolve(rootDir, 'dist')
      if (!fs.existsSync(distDir)) return
      let injected = 0
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = resolve(dir, entry.name)
          if (entry.isDirectory()) {
            walk(full)
            continue
          }
          if (!entry.name.endsWith('.html')) continue
          let html = fs.readFileSync(full, 'utf8')
          if (html.includes('Content-Security-Policy')) continue
          if (!html.includes('<head>')) continue
          const meta = `    <meta http-equiv="Content-Security-Policy" content="${CSP}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />\n`
          html = html.replace('<head>', `<head>\n${meta}`)
          fs.writeFileSync(full, html, 'utf8')
          injected++
        }
      }
      walk(distDir)
      console.log(`Security meta (CSP + referrer) injected into ${injected} HTML pages`)
    }
  }
}

function injectChristmasStatic() {
  return {
    name: 'inject-christmas-static',
    closeBundle() {
      const distDir = resolve(rootDir, 'dist')
      if (!fs.existsSync(distDir)) return
      let injected = 0
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = resolve(dir, entry.name)
          if (entry.isDirectory()) {
            walk(full)
            continue
          }
          if (!entry.name.endsWith('.html')) continue
          const rel = full.slice(distDir.length + 1).replace(/\\/g, '/')
          if (rel === 'index.html' || rel === 'mapa-interactivo-salento.html') continue
          let html = fs.readFileSync(full, 'utf8')
          if (html.includes('/christmas-static.js')) continue
          if (!html.includes('</head>')) continue
          html = html.replace('</head>', '  <script src="/christmas-static.js"></script>\n  </head>')
          fs.writeFileSync(full, html, 'utf8')
          injected++
        }
      }
      walk(distDir)
      console.log(`christmas-static.js injected into ${injected} static HTML pages`)
    }
  }
}

function optimizeCssLoading() {
  return {
    name: 'optimize-css-loading',
    apply: 'build',
    closeBundle() {
      const distDir = resolve(rootDir, 'dist')
      const indexPath = resolve(distDir, 'index.html')
      if (!fs.existsSync(indexPath)) return

      let html = fs.readFileSync(indexPath, 'utf8')

      html = html.replace(
        /<link rel="stylesheet" crossorigin href="\/assets\/(mapa-map-[^"]+\.css)">/g,
        '<link rel="stylesheet" crossorigin href="/assets/$1" media="print" onload="this.media=\'all\'"><noscript><link rel="stylesheet" crossorigin href="/assets/$1"></noscript>'
      )
      html = html.replace(
        /<link rel="stylesheet" crossorigin href="\/assets\/(heavy-components-[^"]+\.css)">/g,
        '<link rel="stylesheet" crossorigin href="/assets/$1" media="print" onload="this.media=\'all\'"><noscript><link rel="stylesheet" crossorigin href="/assets/$1"></noscript>'
      )
      html = html.replace(
        /<link rel="stylesheet" crossorigin href="\/assets\/(leaflet-vendor-[^"]+\.css)">/g,
        '<link rel="stylesheet" crossorigin href="/assets/$1" media="print" onload="this.media=\'all\'"><noscript><link rel="stylesheet" crossorigin href="/assets/$1"></noscript>'
      )

      html = html.replace(
        /<link rel="stylesheet" crossorigin href="\/assets\/([^"]+\.css)">/g,
        (match, file: string) => {
          const cssPath = resolve(distDir, 'assets', file)
          if (!fs.existsSync(cssPath)) return match
          const css = fs.readFileSync(cssPath, 'utf8')
          if (css.length > 4096) return match
          return `<style>${css}</style>`
        }
      )

      html = html.replace(
        /<link rel="stylesheet" crossorigin href="\/assets\/(main-[^"]+\.css)">/g,
        '<link rel="preload" crossorigin href="/assets/$1" as="style" onload="this.onload=null;this.rel=\'stylesheet\'"><noscript><link rel="stylesheet" crossorigin href="/assets/$1"></noscript>'
      )
      fs.writeFileSync(indexPath, html, 'utf8')
      console.log('CSS loading optimized: all external CSS loads with media="print" (critical CSS is inline)')
    }
  }
}

export default defineConfig({
  plugins: [react(), injectChristmasStatic(), optimizeCssLoading(), injectSecurityMeta()],
  base: '/',
  build: {
    outDir: 'dist',
    copyPublicDir: true,
    chunkSizeWarningLimit: 400,
    minify: 'terser',
    sourcemap: false,
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.warn'],
        passes: 2,
      },
      mangle: {
        safari10: true,
      },
      format: {
        comments: false,
      },
    },

    target: 'esnext',
    cssCodeSplit: true,
    reportCompressedSize: true,
    assetsInlineLimit: 4096,

    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html'),
        mapa: resolve(rootDir, 'mapa-interactivo-salento.html'),
      },
      output: {

        codeSplitting: {
          groups: [

            {
              name: 'react-core',
              test: (id: string) => {
                const p = id.replace(/\\/g, '/')
                return (
                  p.includes('/node_modules/react/') ||
                  p.includes('/node_modules/react-dom/') ||
                  p.includes('/node_modules/scheduler/')
                )
              },
              priority: 20,
            },

            {
              name: 'leaflet-vendor',
              test: (id: string) => {
                const p = id.replace(/\\/g, '/')
                return (
                  p.includes('/node_modules/leaflet/') ||
                  p.includes('/node_modules/react-leaflet/') ||
                  p.includes('/node_modules/@react-leaflet/')
                )
              },
              priority: 5,
            },

            {
              name: 'icons-vendor',
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 15,
            },

            {
              name: 'seo-vendor',
              test: /node_modules[\\/]react-helmet/,
              priority: 18,
            },

          ],
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    }
  },
  publicDir: 'public',
  server: {
    port: 3000,
    host: '0.0.0.0',
    strictPort: false,
    open: false
  },
  test: {
    environment: 'node',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'leaflet', 'lucide-react', 'qrcode'],
    force: false
  }
})
