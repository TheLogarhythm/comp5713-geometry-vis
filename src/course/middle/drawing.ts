import type { Mark, Frame } from '../types'
import type { P2, Triangle } from './planar'

type Tone = NonNullable<Mark['tone']>
export const name = (i: number) => String.fromCharCode(65 + i)
export const tag = (t: number[]) => t.map(name).join('')
export const point = ([x, y]: P2, label: string, tone: Tone = 'ink'): Mark => ({
  kind: 'point',
  x,
  y,
  label,
  tone,
})
export const line = (a: P2, b: P2, tone: Tone = 'ink', dash = false): Mark => ({
  kind: 'line',
  x: a[0],
  y: a[1],
  x2: b[0],
  y2: b[1],
  tone,
  dash,
})
export const polygon = (points: P2[], tone: Tone = 'soft'): Mark => ({
  kind: 'polygon',
  points,
  tone,
})
export const circle = ([x, y]: P2, r: number, tone: Tone = 'accent'): Mark => ({
  kind: 'circle',
  x,
  y,
  r,
  tone,
  dash: true,
})
export function edges(sites: P2[], triangles: Triangle[], tone: Tone = 'muted'): Mark[] {
  const seen = new Set<string>(),
    marks: Mark[] = []
  for (const t of triangles)
    for (let j = 0; j < 3; j++) {
      const a = t[j],
        b = t[(j + 1) % 3],
        key = [Math.min(a, b), Math.max(a, b)].join(',')
      if (!seen.has(key)) {
        seen.add(key)
        marks.push(line(sites[a], sites[b], tone))
      }
    }
  return marks
}
export function frame(
  line: number,
  message: string,
  marks: Mark[],
  values: [string, string][] = [],
  key = false,
): Frame {
  return { line, message, marks, values, key }
}
export const siteMarks = (sites: P2[], active = -1) =>
  sites.map((p, i) => point(p, name(i), i === active ? 'accent' : 'ink'))
