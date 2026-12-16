import type { CSSProperties } from 'react'

// "TD" drawn on a 7×5 pixel grid: T (3 wide) · gap · D (3 wide).
const T = ['111', '010', '010', '010', '010']
const D = ['110', '101', '101', '101', '110']

const cells: { x: number; y: number; accent: boolean }[] = []
for (let y = 0; y < 5; y++) {
  for (let x = 0; x < 3; x++) if (T[y][x] === '1') cells.push({ x, y, accent: false })
  for (let x = 0; x < 3; x++) if (D[y][x] === '1') cells.push({ x: x + 4, y, accent: true })
}

/** Pixel monogram: assembles pixel-by-pixel on load, ripples on hover. */
export default function PixelLogo() {
  return (
    <span className="pixel-logo" aria-hidden="true">
      {cells.map(({ x, y, accent }) => (
        <i key={`${x}-${y}`} data-accent={accent || undefined}
          style={{ gridColumn: x + 1, gridRow: y + 1, '--x': x, '--y': y } as CSSProperties} />
      ))}
    </span>
  )
}
