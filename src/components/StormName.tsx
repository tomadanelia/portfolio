import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/pixelNoise'

/**
 * Thunderstorm over the hero name, recreated from a reference GIF
 * (9.7 s loop, 50 ms frames — timings and colours sampled from it).
 *
 * The <h1> stays real text: its 8 hard colour bands are CSS variables
 * (--b0 … --b7) that this component re-tints every frame:
 *   calm (bright cyan → purple) → dark storm → lightning-lit → white flash.
 * A canvas laid over the name draws the rest, all as monospace glyphs:
 *   slanted rain, jagged lightning bolts (with forks) that punch holes
 *   through the letters, orange sparks, and an orange burn mark clipped to
 *   the letter shapes.
 */

// Band colours, top → bottom (sampled from the GIF)
const CALM = ['#d2effd', '#93e6ff', '#69e0ff', '#2fd7fe', '#00d1ff', '#1e99db', '#3677c9', '#5a43ad']
const DARK = ['#0095e8', '#019ac8', '#008eb3', '#007893', '#00687f', '#0f4c6d', '#1b3b64', '#2c2157']
const LIT = ['#90cff3', '#8ccfe5', '#8ccfe5', '#8dc2cf', '#64b5c6', '#6a9eb8', '#7a91b2', '#7f76a7']
const FLASH = ['#eef9ff', '#d2effd', '#d2effd', '#c9eaf8', '#b3def0', '#b3d0ea', '#b8c4e6', '#b4aedc']

const BOLT = '#b3def0', BOLT_DIM = '#7a91b2'
const SPARK = '#f95622', EMBER = '#712610', BURN = '#c85d35'
const RAIN = ['#aaa4dc', '#8787cb', '#534a7f', '#3c4059']
const RAIN_GLYPHS = ['\\', '\\', '\\', '\\', ',', '.', "'"]
const SPARK_GLYPHS = ['*', "'", '.', ',', '*']

const FRAME = 50, LOOP = 194                      // 194 frames × 50 ms = 9.7 s
// Lightning level for every even frame 12…134 (0 dark, .8 lit, >1 flash), read off the GIF
const LEVELS: Record<number, number> = {
  42: 0.6, 44: 0.8, 46: 0.6, 48: 0.8, 50: 1, 52: 1, 54: 0.8,
  56: 0.35, 58: 0.35, 60: 0.35, 62: 0.35, 64: 0.35, 66: 0.35,
  68: 1.15, 70: 0.8, 72: 0.8, 74: 1, 76: 1.15, 78: 1.6, 80: 0.8, 82: 0.6, 84: 0.6, 86: 0.6, 88: 0.6, 90: 0.6,
  92: 0, 94: 0.8, 96: 0.6, 98: 0.8, 100: 0.8, 102: 1, 104: 0.8,
  106: 0.35, 108: 0.35, 110: 0.35, 112: 0.35, 114: 0.35, 116: 0.35, 118: 0.35,
  120: 1, 122: 0.6, 124: 0.6, 126: 0.6, 128: 0.8, 130: 0.8, 132: 0.35,
}
// Strikes: [start frame, end frame, leaves a burn mark?]
const STRIKES: [number, number, boolean][] = [[42, 56, false], [68, 82, true], [94, 106, false], [120, 132, true]]

const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const mixHex = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b)
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.min(1, Math.max(0, t))).toString(16).padStart(2, '0')).join('')
}

/** Calm weight (1 = calm palette) and lightning level for a (fractional) frame. */
function mood(f: number) {
  let calm = 0
  if (f < 12) calm = 1 - f / 12                    // clouds roll in
  else if (f > 134 && f < 146) calm = (f - 134) / 12   // clears up
  else if (f >= 146) calm = 1
  const even = Math.floor(f / 2) * 2
  return { calm, level: LEVELS[even] ?? 0 }
}

function palette(f: number) {
  const { calm, level } = mood(f)
  return CALM.map((c, i) => {
    const storm = level <= 0.8
      ? mixHex(DARK[i], LIT[i], level / 0.8)
      : mixHex(LIT[i], FLASH[i], (level - 0.8) / 0.8)
    return mixHex(storm, c, calm)
  })
}

type Cell = { c: number; r: number; g: string; hole: boolean }
type Bolt = { cells: Cell[]; strike: number; hitX: number }
type Burn = { rects: [number, number][]; until: number }
type Drop = { x: number; y: number; v: number; g: string; col: string }
type Spark = { x: number; y: number; vx: number; vy: number; born: number; life: number; g: string }

export default function StormName() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const wrap = canvas?.parentElement
    const h1 = wrap?.querySelector('h1')
    const ctx = canvas?.getContext('2d')
    if (!canvas || !wrap || !h1 || !ctx) return

    const setBands = (cols: string[]) => cols.forEach((c, i) => wrap.style.setProperty(`--b${i}`, c))
    const reduce = prefersReducedMotion()

    let W = 0, H = 0, dpr = 1, cw = 8, ch = 15
    let textTop = 0, textBottom = 0, textLeft = 0, textRight = 0
    const mask = document.createElement('canvas')          // the name's letter shapes, for holes + burn
    const scratch = document.createElement('canvas')
    let drops: Drop[] = []
    let sparks: Spark[] = []
    let bolt: Bolt | null = null
    let burn: Burn | null = null
    let maskAlpha = new Uint8Array(0), maskW = 0
    let lastStrike = -1, lastFrame = -1
    let raf = 0, visible = true
    const t0 = performance.now() - 146 * FRAME              // start in the calm part of the loop

    const font = '13px "IBM Plex Mono", ui-monospace, monospace'

    const measure = () => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = r.width; H = r.height
      for (const c of [canvas, mask, scratch]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr) }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.font = font
      cw = ctx.measureText('M').width
      ch = 15

      // rasterise the real text into the mask, band the h1 spans to the cap height
      const m = mask.getContext('2d')!
      m.setTransform(dpr, 0, 0, dpr, 0, 0)
      m.clearRect(0, 0, W, H)
      m.fillStyle = '#fff'
      textTop = Infinity; textBottom = -Infinity; textLeft = Infinity; textRight = -Infinity
      h1.querySelectorAll<HTMLElement>(':scope > span').forEach(span => {
        const cs = getComputedStyle(span)
        const b = span.getBoundingClientRect()
        m.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
        if ('letterSpacing' in m) (m as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing
        m.textBaseline = 'alphabetic'
        const text = span.textContent ?? ''
        const tm = m.measureText(text)
        const lh = parseFloat(cs.lineHeight) || b.height
        const baseline = (lh - (tm.fontBoundingBoxAscent + tm.fontBoundingBoxDescent)) / 2 + tm.fontBoundingBoxAscent
        const cap = m.measureText('H').actualBoundingBoxAscent
        span.style.setProperty('--cap0', `${((baseline - cap) / b.height) * 100}%`)
        span.style.setProperty('--cap1', `${(baseline / b.height) * 100}%`)
        const x = b.left - r.left, y = b.top - r.top
        m.fillText(text, x, y + baseline)
        textTop = Math.min(textTop, y + baseline - cap)
        textBottom = Math.max(textBottom, y + baseline)
        textLeft = Math.min(textLeft, x)
        textRight = Math.max(textRight, x + tm.width)
      })

      const md = m.getImageData(0, 0, mask.width, mask.height).data
      maskW = mask.width
      maskAlpha = new Uint8Array(mask.width * mask.height)
      for (let i = 0; i < maskAlpha.length; i++) maskAlpha[i] = md[i * 4 + 3]

      drops = Array.from({ length: Math.round((W * H) / 2600) }, () => newDrop(Math.random() * H))
    }

    const newDrop = (y = -10): Drop => ({
      x: Math.random() * (W + 80) - 40, y, v: 260 + Math.random() * 200,
      g: RAIN_GLYPHS[Math.floor(Math.random() * RAIN_GLYPHS.length)],
      col: RAIN[Math.floor(Math.random() * RAIN.length)],
    })

    // jagged bolt of / \ | glyphs from the top to the ground, maybe with a fork
    const makeBolt = (strike: number): Bolt => {
      const cols = Math.floor(W / cw), rows = Math.floor(H / ch)
      const span = Math.max(1, (textRight - textLeft) / cw)
      let c = Math.floor(textLeft / cw + span * (0.1 + Math.random() * 0.8))
      const cells: Cell[] = []
      const fork = Math.random() < 0.7 ? Math.floor(rows * (0.25 + Math.random() * 0.4)) : -1
      for (let r = 0; r < rows; r++) {
        const k = Math.random()
        const g = k < 0.3 ? '|' : k < 0.65 ? '/' : '\\'
        if (g === '/') c -= 1
        cells.push({ c, r, g, hole: false })
        if (Math.random() < 0.18) cells.push({ c: c + (g === '/' ? -1 : 1), r, g: g === '|' ? '/' : g, hole: false })   // doubled stroke
        if (g === '\\') c += 1
        c = Math.max(1, Math.min(cols - 2, c))
        if (r === fork) {                                   // short branch off to the other side
          let bc = c, dir = Math.random() < 0.5 ? -1 : 1
          for (let br = r + 1; br < Math.min(rows, r + 4 + Math.floor(Math.random() * 6)); br++) {
            bc += dir
            cells.push({ c: bc, r: br, g: dir < 0 ? '/' : '\\', hole: false })
            if (Math.random() < 0.3) dir = -dir
          }
        }
      }
      for (const p of cells) p.hole = inText(p.c * cw, p.r * ch)
      // where it crosses the middle of the name → burn + sparks there
      const mid = cells.find(p => p.r * ch >= (textTop + textBottom) / 2)
      return { cells, strike, hitX: (mid?.c ?? c) * cw }
    }

    const burst = (x: number, y: number, n: number, now: number) => {
      for (let i = 0; i < n; i++) sparks.push({
        x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 90,
        born: now, life: 600 + Math.random() * 900,
        g: SPARK_GLYPHS[Math.floor(Math.random() * SPARK_GLYPHS.length)],
      })
    }

    const inText = (x: number, y: number) =>
      maskAlpha[Math.round((y + ch / 2) * dpr) * maskW + Math.round((x + cw / 2) * dpr)] > 0

    let lastNow = 0
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - (lastNow || now)) / 1000)
      lastNow = now
      const f = (((now - t0) / FRAME) % LOOP + LOOP) % LOOP
      const frame = Math.floor(f)
      if (frame !== lastFrame) { setBands(palette(f)); lastFrame = frame }
      const { calm, level } = mood(f)
      const storm = 1 - calm

      ctx.clearRect(0, 0, W, H)
      ctx.font = font
      ctx.textBaseline = 'top'

      // rain
      for (const d of drops) {
        d.y += d.v * dt
        d.x += d.v * 0.32 * dt
        if (d.y > H) Object.assign(d, newDrop())
      }
      if (storm > 0.05) {
        ctx.globalAlpha = Math.min(1, storm * 1.2)
        for (let i = 0; i < drops.length * storm; i++) {
          const d = drops[i]
          ctx.fillStyle = level > 1 ? RAIN[0] : d.col
          ctx.fillText(d.g, d.x, d.y)
        }
        ctx.globalAlpha = 1
      }

      // lightning
      const strikeIdx = STRIKES.findIndex(([a, b]) => f >= a && f < b)
      if (strikeIdx >= 0 && strikeIdx !== lastStrike) {
        lastStrike = strikeIdx
        bolt = makeBolt(strikeIdx)
        if (STRIKES[strikeIdx][2]) {                                 // burn mark: pixel blocks down the struck letter
          const px = 7, rects: [number, number][] = []
          for (let y = textTop - px; y < textBottom + px; y += px)
            for (let dx = -2; dx <= 1; dx++)
              if (Math.random() < (Math.abs(dx + 0.5) > 1 ? 0.35 : 0.85)) rects.push([Math.round(bolt.hitX / px + dx) * px, y])
          burn = { rects, until: now + (STRIKES[strikeIdx][1] - STRIKES[strikeIdx][0]) * FRAME + 700 }
        }
        burst(bolt.hitX, textBottom, 10, now)                       // sparks where it hits the letters
        const tail = bolt.cells[bolt.cells.length - 1]
        burst(tail.c * cw, H - 10, 14, now)                          // and on the ground
      }
      if (strikeIdx < 0) { bolt = null; if (f < STRIKES[0][0]) lastStrike = -1 }
      if (bolt) {
        const bright = level >= 0.8
        for (const p of bolt.cells) {
          const x = p.c * cw, y = p.r * ch
          if (p.hole) {                                              // punch a hole through the letter
            ctx.fillStyle = '#111214'
            ctx.fillRect(x, y, cw, ch)
          }
          ctx.fillStyle = bright ? BOLT : BOLT_DIM
          ctx.fillText(p.g, x, y)
        }
      }

      // orange burn on the struck letter (clipped to the glyph shapes), fades after the bolt
      if (burn) {
        const left = burn.until - now
        if (left <= 0) burn = null
        else {
          const s = scratch.getContext('2d')!
          s.setTransform(dpr, 0, 0, dpr, 0, 0)
          s.globalCompositeOperation = 'source-over'
          s.clearRect(0, 0, W, H)
          s.fillStyle = BURN
          for (const [x, y] of burn.rects) s.fillRect(x, y, 7, 7)
          s.setTransform(1, 0, 0, 1, 0, 0)
          s.globalCompositeOperation = 'destination-in'
          s.drawImage(mask, 0, 0)
          ctx.setTransform(1, 0, 0, 1, 0, 0)
          ctx.globalAlpha = Math.min(1, left / 500)
          ctx.drawImage(scratch, 0, 0)
          ctx.globalAlpha = 1
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        }
      }

      // sparks
      sparks = sparks.filter(s => now - s.born < s.life)
      for (const s of sparks) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 220 * dt
        const age = (now - s.born) / s.life
        if (Math.random() < 0.15) continue                           // flicker
        ctx.fillStyle = age < 0.45 ? SPARK : EMBER
        ctx.fillText(s.g, s.x, s.y)
      }
    }

    const loop = (now: number) => { draw(now); raf = visible ? requestAnimationFrame(loop) : 0 }
    const start = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop) }

    const ro = new ResizeObserver(measure)
    ro.observe(wrap)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start() })
    io.observe(wrap)
    let cancelled = false
    document.fonts.ready.then(() => { if (!cancelled) measure() })

    measure()
    setBands(CALM)
    start()
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return <canvas ref={ref} className="storm-name" aria-hidden="true" />
}
