import { useCallback, useEffect, useMemo, useState } from 'react'
import { createTerminalTimeline, getTerminalFrame, TERMINAL_DURATION } from '../utils/terminalPlayback'
import type { TerminalCommand } from '../utils/terminalPlayback'

export function useTerminalPlayback(commands: readonly TerminalCommand[]) {
  // Identical command content must not restart playback on a parent's re-render.
  const commandKey = JSON.stringify(commands)
  const timeline = useMemo(
    () => createTerminalTimeline(JSON.parse(commandKey) as TerminalCommand[]),
    [commandKey],
  )
  const [elapsed, setElapsed] = useState(0)
  const [playbackId, setPlaybackId] = useState(0)
  const replay = useCallback(() => {
    setElapsed(0)
    setPlaybackId(id => id + 1)
  }, [])

  useEffect(() => {
    // Text is progressively revealed even with reduced motion enabled.
    // CSS still removes the terminal's floating, fading, and cursor blinking.
    setElapsed(0)
    let lastTick = performance.now()
    let progress = 0
    let frameId: number
    const onVisibilityChange = () => { lastTick = performance.now() }
    const tick = (now: number) => {
      if (!document.hidden) progress = Math.min(progress + now - lastTick, TERMINAL_DURATION)
      lastTick = now
      setElapsed(progress)
      if (progress < TERMINAL_DURATION) frameId = requestAnimationFrame(tick)
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    frameId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frameId)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [timeline, playbackId])

  return { ...getTerminalFrame(timeline, elapsed), replay }
}
