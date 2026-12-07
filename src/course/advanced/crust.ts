import type { Frame } from '../types'
import { f, norm, point, line, label, type Case, type Edge, type Point } from './draw.ts'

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
  type Event = { p: number; q: number; edges: Edge[] } & ({ phase: 1; added: boolean } | { phase: 2; first: number })
  const events: Event[] = []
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
    const added = !edges.has(key)
    if (added) {
      edges.set(key, [p, q])
      neighbors[p].push(q)
      neighbors[q].push(p)
    }
    events.push({ p, q, phase: 1, added, edges: [...edges.values()] })
  }
  // Degrees and candidate directions in pass two come from the frozen first-pass edge set.
  for (let p = 0; p < points.length; p++) {
    if (neighbors[p].length !== 1) continue
    const first = neighbors[p][0]
    const s = points[first],
      a = points[p]
    const q = nearest(
      p,
      (i) => (points[i].x - a.x) * (s.x - a.x) + (points[i].y - a.y) * (s.y - a.y) < 0,
    )
    if (q < 0) continue
    edges.set(edgeKey(p, q), [p, q])
    events.push({ p, q, phase: 2, first, edges: [...edges.values()] })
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
      ...(e.phase === 2 ? [line(points[e.p], points[e.first], 'muted', true)] : []),
      line(points[e.p], points[e.q], 'accent'),
      ...sites,
      point(points[e.p], label(e.p), 'accent'),
      point(points[e.q], label(e.q), 'accent'),
    ],
    message:
      e.phase === 1
        ? label(e.q) + ' is closest to ' + label(e.p) + ' at distance ' + f(norm(points[e.p], points[e.q])) +
          (e.added ? '. Add the highlighted edge.' : '. The highlighted edge is already in the graph.')
        : label(e.p) + ' has just one first-pass neighbor, ' + label(e.first) + ' (dashed edge). Add ' + label(e.q) +
          ', the closest sample that makes an angle greater than 90° with that edge.',
    values: [
      ['Pass', e.phase === 1 ? 'Nearest neighbor' : 'Obtuse neighbor'],
      ['Undirected edges', String(e.edges.length)],
    ],
  }))
  const firstPassCount = events.filter((e) => e.phase === 1).length
  const firstPass = events[firstPassCount - 1].edges
  const degrees = points.map(() => 0)
  for (const [a, b] of firstPass) {
    degrees[a]++
    degrees[b]++
  }
  const eligible = degrees.flatMap((degree, i) => degree === 1 ? [i] : [])
  frames.splice(firstPassCount, 0, {
    line: 1,
    key: true,
    marks: [
      ...firstPass.map(([a, b]) => line(points[a], points[b], 'active')),
      ...sites,
      ...eligible.map((i) => point(points[i], '', 'accent')),
    ],
    message: 'Save the first-pass graph. The highlighted ' + eligible.length + ' sites each have one neighbor and can look for a second connection.',
    values: [['Sites with one neighbor', String(eligible.length)]],
  })
  const reconstructed = new Set(edges.map(([a, b]) => edgeKey(a, b)))
  const missing = trueEdges.filter(([a, b]) => !reconstructed.has(edgeKey(a, b)))
  const wrong = edges.filter(([a, b]) => !reference.has(edgeKey(a, b))).length
  frames.push({
    line: 3,
    key: true,
    marks: [
      ...edges.map(([a, b]) =>
        line(points[a], points[b], reference.has(edgeKey(a, b)) ? 'active' : 'accent'),
      ),
      ...missing.map(([a, b]) => line(points[a], points[b], 'muted', true)),
      ...sites,
    ],
    message:
      wrong || missing.length
        ? 'The bright edges are ' + wrong + ' extra connections. Dashed segments show the ' + missing.length + ' missing circle connections.'
        : 'The reconstructed edges match the cyclic order of the sampled circles.',
    values: [
      ['Extra edges', String(wrong)],
      ['Missing edges', String(missing.length)],
    ],
  })
  return frames
}
