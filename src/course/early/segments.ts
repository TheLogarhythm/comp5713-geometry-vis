import type { Difficulty } from '../types.ts'
import type { P } from './graphics.ts'

export type Edge = { a: P; b: P; id: string }
export const at = (e: Edge, x: number) =>
  e.a[1] + ((e.b[1] - e.a[1]) * (x - e.a[0])) / (e.b[0] - e.a[0])
export function edgesFor(d: Difficulty): Edge[] {
  const segments: [P, P][] = [
    [
      [70, 120],
      [292, 90],
    ],
    [
      [197, 225],
      [454, 198],
    ],
    [
      [97, 154],
      [508, 172],
    ],
  ]
  if (d === 'challenge')
    segments.push(
      [
        [122, 74],
        [430, 60],
      ],
      [
        [248, 252],
        [492, 235],
      ],
      [
        [55, 197],
        [180, 181],
      ],
      [
        [326, 127],
        [534, 101],
      ],
    )
  return segments.map(([a, b], i) => ({ a, b, id: String.fromCharCode(65 + i) }))
}
