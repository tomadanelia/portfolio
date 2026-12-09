export type TerminalCommand = { readonly command: string; readonly output: string }

export const TERMINAL_DURATION = 10_000
const INITIAL_DELAY = 450
const RESPONSE_DELAY = 320
const OUTPUT_PAUSE = 850

/** Fit command typing, response delays, and reading pauses into one ten-second pass. */
export function createTerminalTimeline(commands: readonly TerminalCommand[]) {
  const characterCount = commands.reduce((count, entry) => count + entry.command.length, 0)
  const typingBudget = TERMINAL_DURATION - INITIAL_DELAY - commands.length * (RESPONSE_DELAY + OUTPUT_PAUSE)
  const characterDuration = typingBudget / Math.max(characterCount, 1)
  let start = INITIAL_DELAY

  return commands.map(entry => {
    const typingEnd = start + entry.command.length * characterDuration
    const outputAt = typingEnd + RESPONSE_DELAY
    const step = { ...entry, start, typingEnd, outputAt, characterDuration }
    start = outputAt + OUTPUT_PAUSE
    return step
  })
}

export function getTerminalFrame(timeline: ReturnType<typeof createTerminalTimeline>, elapsed: number) {
  const complete = elapsed >= TERMINAL_DURATION
  return {
    complete,
    lines: timeline.map((step, index) => {
      const started = index === 0 || elapsed >= step.start
      const characterCount = Math.max(0, Math.floor((elapsed - step.start) / step.characterDuration))
      const outputVisible = complete || elapsed >= step.outputAt
      return {
        promptVisible: complete || started,
        command: complete ? step.command : step.command.slice(0, characterCount),
        outputVisible,
        cursorVisible: started && !outputVisible && !complete,
      }
    }),
  }
}
