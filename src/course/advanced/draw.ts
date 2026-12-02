import type { Mark } from '../types'
export type Point = { x: number; y: number }
export type Tone = NonNullable<Mark['tone']>
export type Case = 'simple' | 'challenge'
export type Edge = [number, number]

export const norm = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const label = (i: number) => String.fromCharCode(65 + (i % 26)) + (i >= 26 ? '′' : '')
export function point(p: Point, name = '', tone: Tone = 'ink'): Mark {
  return { kind: 'point', ...p, label: name, tone }
}
export function line(a: Point, b: Point, tone: Tone = 'muted', dash = false): Mark {
  return { kind: 'line', x: a.x, y: a.y, x2: b.x, y2: b.y, tone, dash }
}
export function text(x: number, y: number, value: string, tone: Tone = 'ink'): Mark {
  return { kind: 'text', x, y, label: value, tone }
}
export const f = (v: number) => (Number.isFinite(v) ? String(Number(v.toFixed(2))) : '∞')

/** Keep nearby point names distinct while preserving their geometric positions. */
export function namedSites(points: Point[], toneAt: (i: number) => Tone = () => 'ink'): Mark[] {
  const anchors: Point[] = []
  const tags: Mark[] = [],
    leaders: Mark[] = []
  const offsets = [
    [7, -7],
    [7, 15],
    [-14, -6],
    [-14, 15],
    [6, -21],
    [6, 28],
    [-25, -10],
    [-25, 20],
    [21, 0],
    [21, -21],
  ]
  for (const [i, p] of points.entries()) {
    let best = { x: p.x + 7, y: p.y - 7 },
      minScore = Infinity
    for (const [dx, dy] of offsets) {
      const x = p.x + dx,
        y = p.y + dy
      const meetsSite = points.filter(
        (q) => q.x > x - 4 && q.x < x + 12 && q.y > y - 14 && q.y < y + 5,
      ).length
      const meetsTag = anchors.filter(
        (q) => Math.abs(x - q.x) < 16 && Math.abs(y - q.y) < 15,
      ).length
      const score = 1000 * (meetsTag + meetsSite) + Math.hypot(dx, dy)
      if (score < minScore) {
        best = { x, y }
        minScore = score
      }
    }
    anchors.push(best)
    if (norm(p, best) > 18) leaders.push(line(p, { x: best.x + 2, y: best.y - 4 }, 'soft'))
    tags.push(text(best.x, best.y, label(i), toneAt(i)))
  }
  return [...leaders, ...points.map((p, i) => ({ ...point(p, '', toneAt(i)), r: 3.05 })), ...tags]
}
