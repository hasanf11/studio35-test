import manifest from './manifest.json'

export type ImgMeta = { w: number; h: number; sizes: number[]; lqip: string }
const M = manifest as Record<string, ImgMeta>

export function meta(key: string): ImgMeta {
  const m = M[key]
  if (!m) {
    console.warn('missing image', key)
    return { w: 16, h: 9, sizes: [640], lqip: '' }
  }
  return m
}

export const url = (key: string, w: number) => `/img/${key}-${w}.webp`

/** The best single URL for a target CSS width (used for preloading and canvases). */
export function pick(key: string, cssWidth: number) {
  const m = meta(key)
  const want = cssWidth * Math.min(window.devicePixelRatio || 1, 2)
  const w = m.sizes.find((s) => s >= want) ?? m.sizes[m.sizes.length - 1]
  return url(key, w)
}

export function srcSet(key: string) {
  return meta(key).sizes.map((w) => `${url(key, w)} ${w}w`).join(', ')
}

export function preload(src: string) {
  return new Promise<void>((res) => {
    const i = new Image()
    i.decoding = 'async'
    i.onload = () => (i.decode ? i.decode().catch(() => undefined).then(() => res()) : res())
    i.onerror = () => res()
    i.src = src
  })
}

export const has = (key: string) => key in M
