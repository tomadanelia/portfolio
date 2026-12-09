declare module 'ascii-magic-art/pieces/puzzle-cube-turns.js' {
  export const meta: { cols: number; rows: number; fps: number }
  export default function create(): (time: number) => { text: string; color: string }
}

declare module 'ascii-magic-art/runtime/player.js' {
  export function play(
    element: HTMLPreElement,
    piece: typeof import('ascii-magic-art/pieces/puzzle-cube-turns.js'),
    options: { still?: boolean; look: { look: 'dense'; all: boolean } },
  ): () => void
}
