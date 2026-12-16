import { useEffect, useRef } from 'react'
import { prefersReducedMotion, vnoise } from '../lib/pixelNoise'

/**
 * A dithered pixel band that dissolves one colour into the section below it.
 * Scroll-linked: as the section comes into view the pixels "melt" away.
 * Colour comes from CSS `color` on the canvas.
 */
export default function PixelEdge({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduce = prefersReducedMotion()
    let raf = 0

    const draw = () => {
      raf = 0
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const cell = r.width < 640 ? 10 : 14
      canvas.width = Math.round(r.width * dpr)
      canvas.height = Math.round(r.height * dpr)
      const cols = Math.ceil(r.width / cell), rows = Math.round(r.height / cell)

      // 0 when the band enters the viewport bottom, 1 when it reaches the upper third
      const vh = window.innerHeight
      const progress = reduce ? 0.5 : Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.66)))

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = getComputedStyle(canvas).color
      ctx.beginPath()
      const s = cell * dpr
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const density = 1 - (y + 0.5) / rows                       // full at the top, empty at the bottom
          if (vnoise(x * 0.45, y * 0.9) * 0.55 + vnoise(x * 1.7 + 31, y * 1.3) * 0.2 + progress * 0.15 < density * 1.05)
            ctx.rect(x * s, y * s, s, s)
        }
      }
      ctx.fill()
    }

    const schedule = () => { if (!raf) raf = requestAnimationFrame(draw) }
    const ro = new ResizeObserver(schedule)
    ro.observe(canvas)
    if (!reduce) window.addEventListener('scroll', schedule, { passive: true })
    schedule()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('scroll', schedule)
    }
  }, [])

  return <canvas ref={ref} className={`pixel-edge ${className}`} aria-hidden="true" />
}
