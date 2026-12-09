import { useEffect, useRef } from 'react'
import { play } from 'ascii-magic-art/runtime/player.js'
import * as piece from 'ascii-magic-art/pieces/puzzle-cube-turns.js'

export default function PuzzleCubeTurns() {
  const ref = useRef<HTMLPreElement>(null)

  useEffect(() => {
    if (!ref.current) return
    return play(ref.current, piece, {
      still: false,
      look: { look: 'dense', all: true },
    })
  }, [])

  return (
    <div className="puzzle-cube" aria-hidden="true">
      <pre ref={ref} style={{ fontSize: 10, fontFamily: 'Menlo, Consolas, monospace' }} />
    </div>
  )
}
