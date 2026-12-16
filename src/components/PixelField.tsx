import { useEffect, useRef } from 'react'
import { SHADES, emptyBuckets, fbm, fillBuckets, hash2, prefersReducedMotion, readShades, vnoise, type Shade } from '../lib/pixelNoise'

/**
 * Full-bleed pixel field behind the hero, in the style of a sparse dot grid:
 * - Scattered square pixels on a wide pitch, clustered by slow noise and
 *   denser towards the bottom and the left/right edges; a few twinkle.
 * - Pointer drags an organic, pulsing cluster of pixels (smoothly trailing the
 *   cursor; its pixels are re-rolled every second) anywhere over the hero,
 *   including the side gutters (listens on window, not on the section).
 * - Click on empty space sends a ripple ring.
 * - Elements marked [data-pixel-clear] stay free of the idle field, but the
 *   cursor/ripples still show behind them, one shade dimmer ("soft").
 * - A "crawler" (sparse, shimmering ring of pixels) shoots across the whole hero
 *   in straight lines (45° at first, a new random 25°–65° angle at every edge),
 *   passing behind text/terminal/cube (dimmed there).
 *   Every 3 s it drops an explosion (a pixel frame-in-a-frame that grows,
 *   holds and dissolves) where it is, and keeps crawling on its route.
 */

type Burst = { x: number; y: number; size: number; start: number; seed: number }
type Crawler = { x: number; y: number; base: number; born: number; cycle: number; seed: number; trail: { x: number; y: number }[]; lastTrail: number }
const GROW = 900, HOLD = 700, FADE = 600
const LIFE = 3000            // time between explosions
const SPEED = 12             // cells per second (~240px/s)
const DIAGONALS = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]

/** Cells of a nested pixel frame of a given size, as [dx, dy, shade] relative to its top-left. */
function frameCells(n: number, seed: number) {
  const out: [number, number, Shade][] = []
  const ring = (d: number) => {
    const cells: [number, number][] = []
    const a = d, b = n - 1 - d
    if (b < a) return cells
    for (let i = a; i <= b; i++) { cells.push([i, a]); if (b !== a) cells.push([i, b]) }
    for (let i = a + 1; i < b; i++) { cells.push([a, i]); if (b !== a) cells.push([b, i]) }
    return cells
  }
  // outer: dotted ring
  for (const [x, y] of ring(0)) if ((x + y) % 2 === 0) out.push([x, y, 'hover'])
  if (n < 5) return out
  // second: solid ring with a few bites taken out
  for (const [x, y] of ring(1)) if (hash2(x + seed, y) > 0.12) out.push([x, y, 'hover'])
  if (n < 9) return out
  // inner frame: solid, with teeth pointing inwards
  for (const [x, y] of ring(3)) out.push([x, y, 'hover'])
  for (const [x, y] of ring(4)) if ((x + y) % 2 === 0 && hash2(x, y + seed) > 0.3) out.push([x, y, 'crest'])
  // a few loose pixels inside
  for (let y = 6; y < n - 6; y++) for (let x = 6; x < n - 6; x++)
    if (hash2(x * 3 + seed, y * 7) > 0.86) out.push([x, y, 'lit'])
  return out
}

const DIMMER: Record<Shade, Shade> = { hover: 'lit', crest: 'mid', lit: 'dim', mid: 'dim', dim: 'dim' }

export default function PixelField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx) return

    const reduce = prefersReducedMotion()
    let colors = readShades(host)
    let cell = 20, cols = 0, rows = 0, dpr = 1
    let blocked = new Uint8Array(0)
    let raf = 0, visible = true, lastClear = 0
    const t0 = performance.now()
    const mouse = { x: 0, y: 0, on: false }
    const sm = { x: 0, y: 0, a: 0, last: 0 }                  // smoothed cursor: position + visibility
    const ripples: { x: number; y: number; t: number }[] = []
    let burst: Burst | null = null
    let crawler: Crawler | null = null
    let nextSpawn = t0 + 2500, lastStep = 0

    const measureClears = () => {
      const r = canvas.getBoundingClientRect()
      blocked = new Uint8Array(cols * rows)
      const range = document.createRange()
      host.querySelectorAll('[data-pixel-clear]').forEach(el => {
        const mode = el.getAttribute('data-pixel-clear')
        const v = mode === 'hard' ? 2 : 1
        // "text": hug the actual lines of text (and buttons), not the whole block box
        let rects: ArrayLike<DOMRect> = [el.getBoundingClientRect()]
        if (mode === 'text') { range.selectNodeContents(el); rects = range.getClientRects() }
        for (const b of Array.from(rects)) {
          if (!b.width || !b.height) continue
          const pad = mode === 'text' ? cell * 0.5 : 0              // merge lines, keep a little air around text
          const x0 = Math.max(0, Math.floor((b.left - pad - r.left) / cell))
          const y0 = Math.max(0, Math.floor((b.top - pad - r.top) / cell))
          const x1 = Math.min(cols, Math.ceil((b.right + pad - r.left) / cell))
          const y1 = Math.min(rows, Math.ceil((b.bottom + pad - r.top) / cell))
          for (let y = y0; y < y1; y++) if (x1 > x0) for (let i = y * cols + x0; i < y * cols + x1; i++) blocked[i] = Math.max(blocked[i], v)
        }
      })
    }

    const measure = () => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(r.width * dpr)
      canvas.height = Math.round(r.height * dpr)
      cell = r.width < 640 ? 14 : 20
      cols = Math.ceil(r.width / cell)
      rows = Math.ceil(r.height / cell)
      colors = readShades(host)
      measureClears()
    }

    const draw = (now: number) => {
      const t = reduce ? 6 : (now - t0) / 1000
      if (now - lastClear > 400) { measureClears(); lastClear = now }   // intro + terminal float move things

      const b = emptyBuckets()
      const intro = reduce ? Infinity : t * 45
      // cursor blob trails the pointer smoothly (crawls after it) and fades in/out
      const dt = Math.min(0.05, (now - (sm.last || now)) / 1000)
      sm.last = now
      if (sm.a < 0.02 && mouse.on) { sm.x = mouse.x; sm.y = mouse.y }
      const follow = 1 - Math.exp(-dt * 6)
      sm.x += (mouse.x - sm.x) * follow
      sm.y += (mouse.y - sm.y) * follow
      sm.a += ((mouse.on ? 1 : 0) - sm.a) * (1 - Math.exp(-dt * 5))
      const bx = sm.x / cell, by = sm.y / cell
      const beat = t % 1, seed = Math.floor(t)                 // pulse once a second
      const R = 4.2 * (1 + 0.35 * (1 - beat) ** 3) * sm.a      // kicks out on the beat, then settles
      const loss = beat * 0.25                                  // pixels drop out as the beat fades
      updateCrawler(now)
      const cr = crawler
      const bb = burst && { x0: burst.x - 1, y0: burst.y - 1, x1: burst.x + burst.size + 1, y1: burst.y + burst.size + 1 }

      for (let y = 0; y < rows; y++) {
        const yn = y / rows
        for (let x = 0; x < cols; x++) {
          const block = blocked[y * cols + x]
          if (block === 2) continue
          const add = (k: Shade) => b[block ? DIMMER[k] : k].push(x, y)
          if (Math.hypot(x - cols / 2, (y - rows) * 1.8) > intro) continue

          // cursor: irregular checkered cluster, new pixels every beat
          if (R > 0.3 && Math.abs(x - bx) < R * 1.7 && Math.abs(y - by) < R * 1.7) {
            const warp = (vnoise(x * 0.55 + seed * 7.3, y * 0.55 - seed * 3.1) - 0.5) * 2.2   // ragged edge
            const d = Math.hypot(x - bx, y - by) + warp
            const h = hash2(x * 7 + seed * 131, y * 13 + seed * 17)
            const chk = ((x + y) & 1) === 0
            if (d < R * 0.35 && h > 0.15 + loss) { add('hover'); continue }
            if (d < R * 0.7 && h > (chk ? 0.25 : 0.6) + loss) { add(chk ? 'hover' : 'crest'); continue }
            if (d < R && h > 0.62 + loss) { add('lit'); continue }
            if (d < R * 1.6 && h > 0.88 + loss * 0.3) { add('mid'); continue }
          }
          let rippled = false
          for (const rp of ripples) {
            const d = Math.abs(x - rp.x) + Math.abs(y - rp.y)
            if (Math.abs(d - ((now - rp.t) / 1000) * 30) < 0.6) rippled = true
          }
          if (rippled) { add('hover'); continue }
          if (block) continue                                     // soft-cleared: no idle field
          if (bb && x >= bb.x0 && x < bb.x1 && y >= bb.y0 && y < bb.y1) continue   // keep the burst legible
          if (cr && Math.abs(x - cr.x) < 4.5 && Math.abs(y - cr.y) < 4.5) continue    // and the crawler
          if (R > 0.3 && Math.hypot(x - bx, y - by) < R * 1.5) continue            // and the cursor cluster

          // scattered field
          const edge = Math.abs(x / cols - 0.5) * 2
          // bottom-left / bottom-right corners: 1 at the corner, fading to 0 about 0.6 screen-heights away
          const dCorner = Math.min(Math.hypot(x, rows - y), Math.hypot(cols - x, rows - y)) / (rows * 0.6)
          const corner = Math.max(0, 1 - dCorner)
          const p = fbm(x * 0.07 + t * 0.03, y * 0.07 - t * 0.02) * 0.95 - 0.5 + yn * yn * 0.5 + edge ** 2 * 0.35 + corner * 0.25
          const h = hash2(x, y)
          if (h > p) continue
          // corners pulse: waves roll out from the corner, and cells blink in and out
          if (corner > 0 && hash2(x + 31, y + Math.floor(t * 2.2 + h * 7) * 17) < corner * 0.35) continue
          const wave = corner > 0 ? Math.max(0, Math.sin(t * 3 - dCorner * 9 + h * 2)) * corner * 2.2 : 0
          const twinkle = hash2(x + 7919, y + Math.floor(t * 0.8 + h * 13) * 131) > 0.985
          const tone = hash2(x + 999, y)
          const base = tone < 0.45 ? 0 : tone < 0.78 ? 1 : tone < 0.94 ? 2 : 3
          b[twinkle ? 'hover' : SHADES[Math.min(4, base + Math.round(wave))]].push(x, y)
        }
      }

      drawBurst(now, b)
      drawCrawler(now, b)

      const s = cell * dpr
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      fillBuckets(ctx, b, colors, s, Math.round(s * 0.42))
      for (let i = ripples.length - 1; i >= 0; i--) if (now - ripples[i].t > 3000) ripples.splice(i, 1)
    }

    const visibleRows = () => {
      const r = canvas.getBoundingClientRect()
      return [Math.max(0, Math.floor(-r.top / cell)), Math.min(rows, Math.floor((window.innerHeight - r.top) / cell))]
    }

    const spawn = (now: number, x?: number, y?: number) => {
      if (x === undefined || y === undefined) {
        const [vTop, vBot] = visibleRows()
        for (let i = 0; i < 60; i++) {
          const cx = 4 + Math.random() * (cols - 8), cy = vTop + 4 + Math.random() * Math.max(1, vBot - vTop - 8)
          if (!blocked[Math.floor(cy) * cols + Math.floor(cx)]) { x = cx; y = cy; break }
        }
        if (x === undefined || y === undefined) return
      }
      crawler = {
        x: x as number, y: y as number, born: now, cycle: now, seed: Math.floor(Math.random() * 1000), trail: [], lastTrail: now,
        base: DIAGONALS[Math.floor(Math.random() * 4)],       // starts at 45°
      }
    }

    const explode = (now: number, c: Crawler) => {
      const size = 11 + Math.floor(Math.random() * 4)
      burst = {
        x: Math.min(Math.max(0, Math.round(c.x - size / 2)), cols - size),
        y: Math.min(Math.max(0, Math.round(c.y - size / 2)), rows - size),
        size, start: now, seed: Math.floor(Math.random() * 1000),
      }
      c.cycle = now                                             // keeps going; next blast in LIFE ms
    }

    const updateCrawler = (now: number) => {
      if (reduce) return
      const dt = Math.min(0.05, (now - (lastStep || now)) / 1000)
      lastStep = now

      if (burst && now - burst.start > GROW + HOLD + FADE) burst = null
      if (!crawler) { if (now >= nextSpawn) spawn(now); return }

      const c = crawler
      if (now - c.cycle > LIFE) explode(now, c)

      // straight line at an angle; at an edge, head back in at a new random angle (25°–65°)
      const vx = Math.cos(c.base), vy = Math.sin(c.base)
      let nx = c.x + vx * SPEED * dt, ny = c.y + vy * SPEED * dt
      const [vTop, vBot] = visibleRows()
      const tilt = () => ((25 + Math.random() * 40) * Math.PI) / 180
      const hitX = (nx < 3 && vx < 0) || (nx > cols - 3 && vx > 0)
      const hitY = (ny < vTop + 3 && vy < 0) || (ny > vBot - 3 && vy > 0)
      if (hitX || hitY) {
        const sx = hitX ? -Math.sign(vx) : Math.sign(vx) || 1      // bounce off the wall it hit,
        const sy = hitY ? -Math.sign(vy) : Math.sign(vy) || 1      // keep going the other way
        const ang = tilt()
        c.base = Math.atan2(sy * Math.sin(ang), sx * Math.cos(ang))
        nx = c.x
        ny = c.y
      }
      c.x = nx
      c.y = ny
      if (now - c.lastTrail > 35) {
        c.trail.unshift({ x: Math.round(c.x), y: Math.round(c.y) })
        c.trail.length = Math.min(c.trail.length, 12)
        c.lastTrail = now
      }
    }

    const drawCrawler = (now: number, b: ReturnType<typeof emptyBuckets>) => {
      const c = crawler
      if (!c) return
      const age = now - c.born
      const charging = now - c.cycle > LIFE - 500                         // gets denser right before it blows
      const R = 3.4 * Math.min(1, age / 500)                    // emerges over half a second
      const flick = Math.floor(now / 110)
      const put = (X: number, Y: number, tone: Shade) => {
        if (X < 0 || Y < 0 || X >= cols || Y >= rows) return
        const v = blocked[Y * cols + X]
        if (v === 2) return
        b[v ? DIMMER[tone] : tone].push(X, Y)
      }
      const cx = Math.round(c.x), cy = Math.round(c.y)
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const X = cx + dx, Y = cy + dy
        const d = Math.hypot(X - c.x, Y - c.y)
        if (d > R) continue
        const h = hash2(X * 3 + flick, Y * 5 + c.seed)         // re-rolled ~9×/s → shimmering, never a full circle
        if (d < 1) put(X, Y, 'hover')
        else if (d < 2.1) { if (h > (charging ? 0.15 : 0.4)) put(X, Y, 'crest') }
        else if (h > (charging ? 0.35 : 0.62)) put(X, Y, charging ? 'crest' : 'lit')
      }
      c.trail.forEach((p, i) => {
        if (hash2(p.x + i, p.y + flick) > 0.45 + i * 0.05) put(p.x, p.y, i < 4 ? 'mid' : 'dim')
      })
    }

    const drawBurst = (now: number, b: ReturnType<typeof emptyBuckets>) => {
      if (!burst) return
      const age = now - burst.start

      const grow = Math.min(1, age / GROW)
      const eased = 1 - (1 - grow) ** 3
      const n = Math.max(1, Math.round(1 + (burst.size - 1) * eased))
      const off = Math.floor((burst.size - n) / 2)              // grow from the centre
      const fade = age > GROW + HOLD ? (age - GROW - HOLD) / FADE : 0
      const flicker = Math.floor(age / 120)
      for (const [dx, dy, shade] of frameCells(n, burst.seed)) {
        const h = hash2(dx * 13 + burst.seed, dy * 7)
        if (h < fade) continue                                    // dissolve out
        const tone: Shade = age > GROW && hash2(dx + flicker, dy + burst.seed) > 0.96 ? 'crest' : shade
        const X = burst.x + off + dx, Y = burst.y + off + dy, v = blocked[Y * cols + X]
        if (v === 2) continue
        b[v ? DIMMER[tone] : tone].push(X, Y)
      }
    }

    const loop = (now: number) => {
      draw(now)
      raf = visible ? requestAnimationFrame(loop) : 0
    }
    const start = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop) }

    // Listen on window: the section is container-width, but the field is full-bleed.
    const inside = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      const x = e.clientX - r.left, y = e.clientY - r.top
      return { x, y, hit: x >= 0 && y >= 0 && x < r.width && y < r.height }
    }
    const onMove = (e: PointerEvent) => {
      const p = inside(e)
      mouse.x = p.x; mouse.y = p.y
      mouse.on = p.hit && e.pointerType === 'mouse'
    }
    const onLeave = () => { mouse.on = false }
    const onDown = (e: PointerEvent) => {
      const p = inside(e)
      if (!p.hit || (e.target as Element).closest('a, button, [data-pixel-clear]')) return
      ripples.push({ x: Math.floor(p.x / cell), y: Math.floor(p.y / cell), t: performance.now() })
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    document.documentElement.addEventListener('pointerleave', onLeave)

    const ro = new ResizeObserver(() => { measure(); if (reduce) draw(performance.now()) })
    ro.observe(host)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    io.observe(canvas)

    if (import.meta.env.DEV) (window as unknown as { pixelBurst: () => void }).pixelBurst = () => { if (crawler) crawler.cycle = -1e9 }

    measure()
    if (reduce) draw(performance.now()); else start()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} className="hero-field" aria-hidden="true" />
}
