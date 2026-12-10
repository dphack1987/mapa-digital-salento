#!/usr/bin/env node
/**
 * CLI helper para agregar artículos a content/noticias.json
 * Uso: node scripts/noticia-new.mjs
 * Interactivo: pregunta título, slug, categoría, etc.
 */

import fs from 'fs'
import path from 'path'
import readline from 'readline'

const NOTICIAS_PATH = path.join(process.cwd(), 'content', 'noticias.json')
const DEFAULTS = {
  author: 'Equipo Salento a la Mano',
  category: 'Turismo',
  image: '/imagenes-salento/pueblo-400.webp',
  imageFull: '/imagenes-salento/pueblo.webp',
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })

function ask(question, defaultVal = '') {
  return new Promise((resolve) => {
    const prompt = defaultVal ? `${question} [${defaultVal}]: ` : `${question}: `
    rl.question(prompt, (answer) => resolve(answer || defaultVal))
  })
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

async function main() {
  console.log('📝 Nuevo artículo para noticias de Salento a la Mano\n')

  const title = await ask('Título del artículo')
  if (!title) {
    console.log('❌ El título es obligatorio')
    rl.close()
    process.exit(1)
  }

  const slug = await ask('Slug (URL amigable)', slugify(title))
  const category = await ask('Categoría (Turismo, Consejos, Historia, Comunidad, Naturaleza, Eventos, Cafés)', DEFAULTS.category)
  const dek = await ask('Subtítulo/dek (línea que resume el artículo)')
  const date = await ask('Fecha (YYYY-MM-DD)', new Date().toISOString().split('T')[0])
  const tags = await ask('Tags separados por coma', '')
  const image = await ask('Imagen (thumbnail 400px)', DEFAULTS.image)
  const imageFull = await ask('Imagen full (1200px)', DEFAULTS.imageFull)

  console.log('\n📝 Escribe el cuerpo del artículo. Usa bloques separados por línea vacía:')
  console.log('  p: texto plano')
  console.log('  h2: encabezado')
  console.log('  ul: lista (una línea por item)')
  console.log('  cta: <label>|<href> (botón de llamada a la acción)')
  console.log('Escribe . en una línea nueva para terminar\n')

  const body = []
  let currentType = null
  let currentContent = []

  while (true) {
    const line = await ask('  ')
    if (line === '.') break
    if (!line.trim()) {
      if (currentType && currentContent.length) {
        const item = currentContent.join(' ')
        if (currentType === 'ul') {
          body.push({ type: 'ul', items: currentContent })
        } else if (currentType === 'cta') {
          const [label, href] = item.split('|')
          body.push({ type: 'cta', label: label.trim(), href: href.trim() })
        } else {
          body.push({ type: currentType, text: item })
        }
      }
      currentType = null
      currentContent = []
      continue
    }
    const [type, ...rest] = line.split(':')
    if (['p', 'h2', 'ul', 'cta'].includes(type.trim())) {
      if (currentType && currentContent.length) {
        const item = currentContent.join(' ')
        if (currentType === 'ul') {
          body.push({ type: 'ul', items: currentContent })
        } else if (currentType === 'cta') {
          const [label, href] = item.split('|')
          body.push({ type: 'cta', label: label.trim(), href: href.trim() })
        } else {
          body.push({ type: currentType, text: item })
        }
      }
      currentType = type.trim()
      currentContent = rest.length ? [rest.join(':').trim()] : []
    } else if (currentType) {
      currentContent.push(line)
    } else {
      currentType = 'p'
      currentContent = [line]
    }
  }

  if (currentType && currentContent.length) {
    const item = currentContent.join(' ')
    if (currentType === 'ul') {
      body.push({ type: 'ul', items: currentContent })
    } else if (currentType === 'cta') {
      const [label, href] = item.split('|')
      body.push({ type: 'cta', label: label.trim(), href: href.trim() })
    } else {
      body.push({ type: currentType, text: item })
    }
  }

  const article = {
    slug,
    title,
    dek,
    date,
    category,
    image,
    imageFull,
    author: DEFAULTS.author,
    tags: tags ? tags.split(',').map(t => t.trim()) : [],
    body,
  }

  const noticias = JSON.parse(fs.readFileSync(NOTICIAS_PATH, 'utf-8'))
  noticias.push(article)
  noticias.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  fs.writeFileSync(NOTICIAS_PATH, JSON.stringify(noticias, null, 2), 'utf-8')

  console.log(`\n✅ Artículo agregado: "${title}"`)
  console.log(`   Slug: ${slug}`)
  console.log(`   Total artículos: ${noticias.length}`)
  console.log('\nEjecuta npm run build para regenerar las páginas.')

  rl.close()
}

main().catch((err) => {
  console.error('Error:', err)
  rl.close()
  process.exit(1)
})
