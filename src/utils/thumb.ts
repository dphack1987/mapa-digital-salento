const OPTIMIZABLE_DIRS = /^\/(pautas|imagenes-salento|banners)\//

export function thumbSrc(src: string | null | undefined): string | undefined {
  if (!src) return undefined
  if (!OPTIMIZABLE_DIRS.test(src)) return src
  const m = src.match(/^(.*)\.(webp|avif|jpe?g|png)$/i)
  if (!m) return src
  return `${m[1]}-400.${m[2].toLowerCase()}`
}
