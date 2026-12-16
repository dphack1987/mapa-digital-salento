/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import { resolve } from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import react from '@vitejs/plugin-react'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

// Páginas estáticas (categorías, pautantes, landings): inyecta el script de
// temporada navideña en <head> (sincrónico → sin FOUC). Excluye las SPAs
// React (index y mapa), que ya tienen su propio anti-FOUC.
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

// Optimizar CSS no crítico: cargar con media="print" para no bloquear render
function optimizeCssLoading() {
  return {
    name: 'optimize-css-loading',
    apply: 'build',
    closeBundle() {
      const distDir = resolve(rootDir, 'dist')
      const indexPath = resolve(distDir, 'index.html')
      if (!fs.existsSync(indexPath)) return

      let html = fs.readFileSync(indexPath, 'utf8')

      // CSS crítico del hero ya está inline en el HTML
      // Todos los CSS externos (main.css, mapa, heavy-components, leaflet) se cargan diferido
      // Esto mejora el LCP porque el navegador no espera CSS antes de pintar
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

      // CSS muy pequeno (p. ej. preload-helper de chunks lazy): inlinearlo evita
      // una peticion render-blocking de ~160-330 ms en movil.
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

      // main.css: carga asíncrona con preload (no bloquea render, se aplica al llegar)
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
  plugins: [react(), injectChristmasStatic(), optimizeCssLoading()],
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
    // Optimización: reducir TBT chunking el JavaScript principal
    target: 'esnext',
    cssCodeSplit: true,
    reportCompressedSize: true,
    assetsInlineLimit: 4096,
    // Reducir el tamaño del chunk principal
    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html'),
        mapa: resolve(rootDir, 'mapa-interactivo-salento.html'),
      },
      output: {
        // Rolldown 1.x: codeSplitting.groups es el API recomendado.
        // Prioridad más alta para chunks críticos
        codeSplitting: {
          groups: [
            // React core - cargar primero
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
            // Leaflet - cargar con baja prioridad (no crítico para LCP)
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
            // Lucide icons - cargar después de React
            {
              name: 'icons-vendor',
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 15,
            },
            // SEO - carga temprana para metadatos
            {
              name: 'seo-vendor',
              test: /node_modules[\\/]react-helmet/,
              priority: 18,
            },
            // SIN grupos para don-chucho/heavy/i18n/seo/tf/three/qr: esos grupos
            // compartidos se volvían dependencias estáticas del chunk main y
            // Vite los emitía como modulepreload en index.html (452KB de
            // Don Chucho descargados+parseados en cada visita). Con splitting
            // natural solo cargan cuando el import() lazy realmente ocurre.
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
    host: '0.0.0.0', // Permitir acceso desde dispositivos externos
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
