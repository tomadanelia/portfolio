// Tiny value noise + fractal sum used by the pixel canvases. No dependencies.
const P = new Uint8Array(512)
{
  const perm = Array.from({ length: 256 }, (_, i) => i)
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[perm[i], perm[j]] = [perm[j], perm[i]]
  }
  for (let i = 0; i < 512; i++) P[i] = perm[i & 255]
}

const smooth = (t: number) => t * t * (3 - 2 * t)

export function vnoise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y)
  const u = smooth(x - xi), v = smooth(y - yi)
  const h = (i: number, j: number) => P[(P[(xi + i) & 255] + yi + j) & 511] / 255
  return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v
}

/** Stable per-cell random number in [0, 1). */
export function hash2(x: number, y: number) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

export const fbm =(x: number, y: number) =>
  vnoise(x, y) * 0.6 + vnoise(x * 2.1, y * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3) * 0.1

export type Shade = 'dim' | 'mid' | 'lit' | 'crest' | 'hover'
export const SHADES: Shade[] = ['dim', 'mid', 'lit', 'crest', 'hover']

/** Reads --px-dim, --px-mid … from an element's computed style. */
export function readShades(el: Element): Record<Shade, string> {
  const s = getComputedStyle(el)
  return Object.fromEntries(SHADES.map(k => [k, s.getPropertyValue(`--px-${k}`).trim()])) as Record<Shade, string>
}

/** Draws every bucket of cells as one path per colour (fast: ~5 fills per frame). */
export function fillBuckets(
  ctx: CanvasRenderingContext2D, buckets: Record<Shade, number[]>, colors: Record<Shade, string>,
  size: number, gap: number, ox = 0, oy = 0,
) {
  for (const k of SHADES) {
    const a = buckets[k]
    if (!a.length) continue
    ctx.fillStyle = colors[k]
    ctx.beginPath()
    for (let j = 0; j < a.length; j += 2) ctx.rect(ox + a[j] * size, oy + a[j + 1] * size, size - gap, size - gap)
    ctx.fill()
  }
}

export const emptyBuckets = (): Record<Shade, number[]> => ({ dim: [], mid: [], lit: [], crest: [], hover: [] })

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
