import type { Mark } from '../types.ts'

export type P = [number, number]
export type Tone = NonNullable<Mark['tone']>
export type Difficulty = 'simple' | 'challenge'
export const name = (i: number) => String.fromCharCode(65 + i)
export const point = ([x, y]: P, label = '', tone: Tone = 'ink'): Mark => ({
  kind: 'point',
  x,
  y,
  label,
  tone,
})
export const line = ([x, y]: P, [x2, y2]: P, tone: Tone = 'ink', dash = false): Mark => ({
  kind: 'line',
  x,
  y,
  x2,
  y2,
  tone,
  dash,
})
export const textAt = (x: number, y: number, label: string, tone: Tone = 'muted'): Mark => ({
  kind: 'text',
  x,
  y,
  label,
  tone,
})
export const poly = (points: P[], tone: Tone = 'soft'): Mark => ({ kind: 'polygon', points, tone })
export const box = (x: number, y: number, w: number, h: number, tone: Tone = 'active'): Mark => ({
  kind: 'rect',
  x,
  y,
  w,
  h,
  tone,
})
export const cross = (a: P, b: P, c: P) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
export const half = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

// Clip a convex polygon to one closed half-plane, preserving its boundary order.
export function clip(subject: P[], signedDistance: (p: P) => number): P[] {
  const result: P[] = []
  for (let i = 0; i < subject.length; i++) {
    const a = subject[i],
      b = subject[(i + 1) % subject.length]
    const da = signedDistance(a),
      db = signedDistance(b)
    if (da >= -1e-8) result.push(a)
    if ((da > 1e-8 && db < -1e-8) || (da < -1e-8 && db > 1e-8)) {
      const t = da / (da - db)
      result.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
    }
  }
  return result
}
export function area(vertices: P[]) {
  return (
    Math.abs(
      vertices.reduce((value, a, i) => {
        const b = vertices[(i + 1) % vertices.length]
        return value + a[0] * b[1] - a[1] * b[0]
      }, 0),
    ) / 2
  )
}
