import type { Frame, Mark } from '../types'
import { f, line, norm, point, text, type Case, type Point } from './draw.ts'

// The gauge a|v| + bx·vx + by·vy is convex and positive for a > |b|.
// Bounds a − |b| ≥ 1 and a + |b| ≤ ρ give the lecture's cost sandwich.
type Face = { vertices: [number, number, number]; a: number; bx: number; by: number }
type Mesh = { vertices: Point[]; faces: Face[]; start: number; end: number }

export function mesh(level: Case): Mesh {
  const columns = level === 'simple' ? 2 : 4,
    rows = level === 'simple' ? 1 : 3
  const vertices: Point[] = [],
    faces: Face[] = []
  const id = (x: number, y: number) => y * (columns + 1) + x
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= columns; x++)
      vertices.push({ x: 65 + (x * 455) / columns, y: 52 + (y * 222) / rows })
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < columns; x++) {
      if (level === 'challenge' && y === 1 && (x === 1 || x === 2)) continue
      const a = id(x, y),
        b = id(x + 1, y),
        c = id(x + 1, y + 1),
        d = id(x, y + 1)
      const triangles: [number, number, number][] =
        (x + y) % 2 === 0
          ? [
              [a, b, d],
              [b, c, d],
            ]
          : [
              [a, b, c],
              [a, c, d],
            ]
      for (const [j, v] of triangles.entries()) {
        const bx =
          level === 'simple' ? (x === 0 ? -0.72 : 0.35) : y === 0 ? -0.74 : y === 2 ? 0.62 : -0.1
        const by = level === 'simple' ? (j === 0 ? 0.28 : -0.35) : x % 2 === 0 ? -0.26 : 0.18
        faces.push({ vertices: v, bx, by, a: 1 + Math.hypot(bx, by) + (j === 1 ? 0.08 : 0) })
      }
    }
  return {
    vertices,
    faces,
    start: id(0, 1),
    end: level === 'simple' ? id(columns, 0) : id(columns, 2),
  }
}
export function directedCost(face: Face, p: Point, q: Point) {
  return face.a * norm(p, q) + face.bx * (q.x - p.x) + face.by * (q.y - p.y)
}

export function steinerGraph(surface: Mesh, subdivisions: number) {
  const points = [...surface.vertices],
    boundaries: number[][] = [],
    samples = new Map<string, number[]>()
  for (const face of surface.faces) {
    const ids = new Set(face.vertices)
    for (let edge = 0; edge < 3; edge++) {
      const endpoints = [face.vertices[edge], face.vertices[(edge + 1) % 3]].sort((a, b) => a - b)
      const [u, v] = endpoints,
        key = u + '-' + v,
        p = points[u],
        q = points[v]
      if (!samples.has(key)) {
        const interior: number[] = []
        for (let i = 1; i <= subdivisions; i++) {
          const t = i / (subdivisions + 1)
          interior.push(points.length)
          points.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t })
        }
        samples.set(key, interior)
      }
      for (const i of samples.get(key)!) ids.add(i)
    }
    boundaries.push([...ids])
  }
  const adj: Map<number, number>[] = points.map(() => new Map())
  surface.faces.forEach((face, i) => {
    for (const a of boundaries[i])
      for (const b of boundaries[i]) {
        if (a === b) continue
        const cost = directedCost(face, points[a], points[b])
        adj[a].set(b, Math.min(adj[a].get(b) ?? Infinity, cost))
      }
  })
  return { points, adj }
}

export function dijkstra(graph: ReturnType<typeof steinerGraph>, start: number, end: number) {
  const d = graph.points.map(() => Infinity),
    previous = graph.points.map(() => -1)
  const done = new Set<number>(),
    settled: { node: number; distance: number; improved: number[] }[] = []
  d[start] = 0
  while (done.size < d.length) {
    let u = -1
    for (let j = 0; j < d.length; j++) if (!done.has(j) && (u === -1 || d[j] < d[u])) u = j
    if (u === -1 || !Number.isFinite(d[u])) break
    done.add(u)
    const improved: number[] = []
    settled.push({ node: u, distance: d[u], improved })
    if (u === end) break
    for (const [v, w] of graph.adj[u])
      if (d[u] + w < d[v]) {
        d[v] = d[u] + w
        previous[v] = u
        improved.push(v)
      }
  }
  const route: number[] = []
  if (Number.isFinite(d[end])) for (let u = end; u !== -1; u = previous[u]) route.push(u)
  return { cost: d[end], route: route.reverse(), settled }
}

export function tracePath(level: Case, samples = 2): Frame[] {
  const surface = mesh(level)
  const graph = steinerGraph(surface, samples),
    result = dijkstra(graph, surface.start, surface.end)
  const meshMarks: Mark[] = surface.faces.flatMap((face) => {
    const v = face.vertices.map((i) => surface.vertices[i])
    const cx = (v[0].x + v[1].x + v[2].x) / 3,
      cy = (v[0].y + v[1].y + v[2].y) / 3
    // A short arrow points in the cheaper direction of this face's gauge.
    const size = Math.hypot(face.bx, face.by),
      dx = -face.bx / size,
      dy = -face.by / size
    const tip = { x: cx + 9 * dx, y: cy + 9 * dy }
    return [
      { kind: 'polygon', points: v.map((p) => [p.x, p.y]), tone: 'soft' } as Mark,
      ...v.map((p, i) => line(p, v[(i + 1) % 3], 'muted')),
      line({ x: cx - 9 * dx, y: cy - 9 * dy }, tip, 'accent'),
      line(tip, { x: tip.x - 5 * dx - 3 * dy, y: tip.y - 5 * dy + 3 * dx }, 'accent'),
      line(tip, { x: tip.x - 5 * dx + 3 * dy, y: tip.y - 5 * dy - 3 * dx }, 'accent'),
    ]
  })
  const base: Mark[] = [
    ...meshMarks,
    ...graph.points.map((p, i) => ({
      ...point(
        p,
        i === surface.start ? 's' : i === surface.end ? 't' : '',
        i < surface.vertices.length ? 'ink' : 'muted',
      ),
      r: i < surface.vertices.length ? 3.6 : 2.1,
    })),
  ]
  if (level === 'challenge') base.push(text(245, 166, 'Obstacle', 'muted'))
  const frames: Frame[] = [
    {
      line: 0,
      key: true,
      marks: base,
      message:
        'The arrows show the cheapest direction of travel in each triangle. Small gray dots are extra sites sampled along the triangle edges.',
      values: [
        ['Free triangles', String(surface.faces.length)],
        ['Interior samples per edge', String(samples)],
      ],
    },
    {
      line: 1,
      marks: base,
      message:
        'Connect every pair of sites on a triangle boundary in both directions. For each direction along a shared edge, use the cheaper of its two triangle costs.',
      values: [
        ['Graph vertices', String(graph.points.length)],
        ['Directed edges', String(graph.adj.reduce((s, a) => s + a.size, 0))],
      ],
    },
  ]
  const siteName = (i: number) => i === surface.start ? 's' : i === surface.end ? 't' : 'site ' + (i + 1)
  const finished: Mark[] = []
  for (const [index, visit] of result.settled.entries()) {
    finished.push({ ...point(graph.points[visit.node], '', 'active'), r: 2.6 })
    frames.push({
      line: 2,
      marks: [
        ...base, ...finished,
        ...visit.improved.map((v) => line(graph.points[visit.node], graph.points[v], 'accent', true)),
        point(graph.points[visit.node], siteName(visit.node), 'accent'),
      ],
      message: 'Finalize the cost to ' + siteName(visit.node) + ' at ' + f(visit.distance) + '. ' +
        (visit.node === surface.end ? 'The destination is settled, so the search ends.' :
          visit.improved.length ? 'The dashed links show ' + visit.improved.length + ' neighbors whose known costs just dropped.' : 'Its outgoing links offer no cheaper costs.'),
      values: [
        ['Settled vertices', String(index + 1)],
        ['Cost from s', f(visit.distance)],
      ],
    })
  }
  const route = result.route
    .slice(1)
    .map((j, i) => line(graph.points[result.route[i]], graph.points[j], 'active'))
  frames.push({
    line: 3,
    key: true,
    marks: [
      ...base,
      ...route,
      ...result.route.map((i) =>
        point(graph.points[i], i === surface.start ? 's' : i === surface.end ? 't' : '', 'active'),
      ),
    ],
    message:
      'Follow the saved predecessors from t back to s. The highlighted route has ' + route.length + ' links and costs ' + f(result.cost) + ' from s to t.',
    values: [
      ['Travel cost', f(result.cost)],
      ['Links', String(route.length)],
      ['Reverse-direction optimum', f(dijkstra(graph, surface.end, surface.start).cost)],
    ],
  })
  return frames
}
