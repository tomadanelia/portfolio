import { useEffect, useLayoutEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/pixelNoise'

const GLYPHS = '█▓▒░#/<>_=+*'
const scramble = (text: string) =>
  [...text].map(ch => (ch === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join('')

/**
 * Text that "decodes" from block glyphs, left to right, the first time it
 * scrolls into view. Screen readers always get the real text.
 * Best on monospace labels, so the width never jumps.
 */
export default function ScrambleText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    if (ref.current) ref.current.textContent = prefersReducedMotion() ? text : scramble(text)
  }, [text])

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    let raf = 0
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      const start = performance.now(), duration = 350 + text.length * 45
      let lastSwap = 0
      const tick = (now: number) => {
        const p = (now - start) / duration
        if (now - lastSwap > 40) {                     // swap glyphs at ~25fps: reads as "decoding"
          lastSwap = now
          const shown = Math.floor(p * text.length)
          el.textContent = text.slice(0, shown) + scramble(text.slice(shown))
        }
        if (p < 1) raf = requestAnimationFrame(tick)
        else el.textContent = text
      }
      raf = requestAnimationFrame(tick)
    }, { rootMargin: '0px 0px -10% 0px' })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.textContent = text }
  }, [text])

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" />
    </>
  )
}
