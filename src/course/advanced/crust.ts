import type { Frame } from '../types'
import { norm, point, line, label, type Case, type Edge, type Point } from './draw.ts'

export function samples(level: Case, count: number): { points: Point[]; trueEdges: Edge[] } {
  const points: Point[] = [],
    trueEdges: Edge[] = []
  const circles =
    level === 'simple'
      ? [[275, 166, 102]]
      : [
          [211, 161, 68],
          [380, 161, 68],
        ]
  for (const [k, [cx, cy, r]] of circles.entries()) {
    const start = points.length
    for (let i = 0; i < count; i++) {
      const t =
        (2 * Math.PI * (i + 0.13 * Math.sin(i * 1.77 + k * 0.4))) / count + (k ? Math.PI : 0)
      points.push({ x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) })
      trueEdges.push([start + i, start + ((i + 1) % count)])
    }
  }
  return { points, trueEdges }
}
const edgeKey = (a: number, b: number) => Math.min(a, b) + '-' + Math.max(a, b)
export function reconstruct(points: Point[]) {
  const edges = new Map<string, Edge>()
  const neighbors: number[][] = points.map(() => [])
  const events: { p: number; q: number; phase: 1 | 2; edges: Edge[] }[] = []
  function nearest(p: number, allowed: (q: number) => boolean) {
    let best = -1,
      dist = Infinity
    for (let i = 0; i < points.length; i++)
      if (i !== p && allowed(i)) {
        const d = norm(points[p], points[i])
        if (d < dist) {
          dist = d
          best = i
        }
      }
    return best
  }
  for (let p = 0; p < points.length; p++) {
    const q = nearest(p, () => true)
    if (q < 0) continue
    const key = edgeKey(p, q)
    if (!edges.has(key)) {
      edges.set(key, [p, q])
      neighbors[p].push(q)
      neighbors[q].push(p)
    }
    events.push({ p, q, phase: 1, edges: [...edges.values()] })
  }
  // Degrees and candidate directions in pass two come from the frozen first-pass edge set.
  for (let p = 0; p < points.length; p++) {
    if (neighbors[p].length !== 1) continue
    const s = points[neighbors[p][0]],
      a = points[p]
    const q = nearest(
      p,
      (i) => (points[i].x - a.x) * (s.x - a.x) + (points[i].y - a.y) * (s.y - a.y) < 0,
    )
    if (q < 0) continue
    edges.set(edgeKey(p, q), [p, q])
    events.push({ p, q, phase: 2, edges: [...edges.values()] })
  }
  return { edges: [...edges.values()], events }
}
export function traceCrust(level: Case, count = 12): Frame[] {
  const { points, trueEdges } = samples(level, count),
    { events, edges } = reconstruct(points)
  const reference = new Set(trueEdges.map(([a, b]) => edgeKey(a, b)))
  const sites = points.map((p, i) => point(p, points.length <= 16 ? label(i) : ''))
  const frames: Frame[] = events.map((e) => ({
    line: e.phase === 1 ? 0 : 2,
    key: e.phase === 2,
    marks: [
      ...e.edges.map(([a, b]) => line(points[a], points[b], 'active')),
      line(points[e.p], points[e.q], 'accent'),
      ...sites,
      point(points[e.p], label(e.p), 'accent'),
      point(points[e.q], label(e.q), 'accent'),
    ],
    message:
      e.phase === 1
        ? 'Connect ' + label(e.p) + ' to its nearest distinct sample ' + label(e.q) + '.'
        : 'Among sites making a strictly obtuse angle with the first edge at ' +
          label(e.p) +
          ', choose the nearest eligible site ' +
          label(e.q) +
          '.',
    values: [
      ['Pass', e.phase === 1 ? 'Nearest neighbor' : 'Obtuse neighbor'],
      ['Undirected edges', String(e.edges.length)],
    ],
  }))
  const wrong = edges.filter(([a, b]) => !reference.has(edgeKey(a, b))).length
  frames.push({
    line: 3,
    key: true,
    marks: [
      ...edges.map(([a, b]) =>
        line(points[a], points[b], reference.has(edgeKey(a, b)) ? 'active' : 'accent'),
      ),
      ...sites,
    ],
    message:
      wrong || edges.length !== trueEdges.length
        ? 'The sampled input produces missing or extra adjacencies. Increase the sample density and compare.'
        : 'The reconstructed edges match the cyclic order of the sampled circles.',
    values: [
      ['Extra edges', String(wrong)],
      ['Missing edges', String(trueEdges.length - edges.length + wrong)],
    ],
  })
  return frames
}
