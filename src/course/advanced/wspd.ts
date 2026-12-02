import type { Frame, Mark } from '../types'
import {
  f,
  label,
  norm,
  namedSites,
  point,
  line,
  text,
  type Case,
  type Edge,
  type Point,
} from './draw.ts'
import { sites, compressedTree, type Node } from './tree.ts'

type Pair = [Node, Node]
type TightBounds = { x: number; y: number; w: number; h: number }
function bounds(n: Node, sites: Point[]): TightBounds {
  const ps = n.indices.map((i) => sites[i])
  const x = Math.min(...ps.map((p) => p.x)),
    y = Math.min(...ps.map((p) => p.y))
  return { x, y, w: Math.max(...ps.map((p) => p.x)) - x, h: Math.max(...ps.map((p) => p.y)) - y }
}
function gap(a: TightBounds, b: TightBounds) {
  return Math.hypot(
    Math.max(0, a.x - b.x - b.w, b.x - a.x - a.w),
    Math.max(0, a.y - b.y - b.h, b.y - a.y - a.h),
  )
}
export function decompose(points: Point[], separation: number) {
  const root = compressedTree(points),
    accepted: Pair[] = []
  const log: { a: Node; b: Node; accept: boolean; lower: number; required: number }[] = []
  function compare(a: Node, b: Node) {
    const u = bounds(a, points),
      v = bounds(b, points)
    const d1 = Math.hypot(u.w, u.h),
      d2 = Math.hypot(v.w, v.h)
    const lower = gap(u, v),
      required = separation * Math.max(d1, d2)
    const accept = lower >= required
    log.push({ a, b, accept, lower, required })
    if (accept) {
      accepted.push([a, b])
      return
    }
    if (d1 >= d2) a.children.forEach((child) => compare(child, b))
    else b.children.forEach((child) => compare(a, child))
  }
  function within(n: Node) {
    for (let i = 0; i < n.children.length; i++) {
      within(n.children[i])
      for (let j = i + 1; j < n.children.length; j++) compare(n.children[i], n.children[j])
    }
  }
  within(root)
  return { accepted, log }
}

const xy = (p: Point) => ({ x: 62 + p.x * 2.15, y: 26 + p.y * 2.15 })
const members = (n: Node) => n.indices.map(label).join(' ')
function box(n: Node, ps: Point[], tone: Mark['tone']): Mark {
  const b = bounds(n, ps),
    p = xy(b)
  return { kind: 'rect', x: p.x - 5, y: p.y - 5, w: b.w * 2.15 + 10, h: b.h * 2.15 + 10, tone }
}
export function tracePairs(level: Case, c = 2): Frame[] {
  const ps = sites(level),
    result = decompose(ps, c)
  let count = 0
  return result.log.map(({ a, b, accept, lower, required }) => {
    if (accept) count++
    return {
      line: accept ? 1 : 2,
      key: accept,
      marks: [
        box(a, ps, 'active'),
        box(b, ps, 'accent'),
        ...namedSites(ps.map(xy), (i) =>
          a.indices.includes(i) ? 'active' : b.indices.includes(i) ? 'accent' : 'muted',
        ),
        text(365, 70, 'Cluster A'),
        text(365, 95, members(a), 'active'),
        text(365, 135, 'Cluster B'),
        text(365, 160, members(b), 'accent'),
      ],
      message: accept
        ? 'Accept this pair. It covers ' +
          a.indices.length * b.indices.length +
          ' unordered site pairs.'
        : 'The boxes are too close for this certificate. Split the larger-diameter bound and compare the child pairs.',
      values: [
        ['Gap lower bound', f(lower)],
        ['Required gap', f(required)],
        ['Pairs accepted', String(count)],
      ],
    }
  })
}

function shortestPaths(ps: Point[], adjacency: number[][], start: number) {
  const d = ps.map(() => Infinity),
    parent = ps.map(() => -1),
    visited = new Set<number>()
  d[start] = 0
  for (let k = 0; k < ps.length; k++) {
    let u = -1
    for (let i = 0; i < ps.length; i++) if (!visited.has(i) && (u < 0 || d[i] < d[u])) u = i
    if (u < 0 || !Number.isFinite(d[u])) break
    visited.add(u)
    for (const v of adjacency[u]) {
      const alt = d[u] + norm(ps[u], ps[v])
      if (alt < d[v]) {
        d[v] = alt
        parent[v] = u
      }
    }
  }
  return { d, parent }
}
export function spanner(ps: Point[], epsilon: number) {
  const { accepted } = decompose(ps, (4 * (1 + epsilon)) / epsilon)
  const edges: Edge[] = accepted.map(([a, b]) => [a.indices[0], b.indices[0]])
  const adj: number[][] = ps.map(() => [])
  for (const [a, b] of edges) {
    adj[a].push(b)
    adj[b].push(a)
  }
  let stretch = 0,
    path: number[] = []
  for (let a = 0; a < ps.length; a++) {
    const { d, parent } = shortestPaths(ps, adj, a)
    for (let b = a + 1; b < ps.length; b++) {
      const ratio = d[b] / norm(ps[a], ps[b])
      if (ratio <= stretch) continue
      stretch = ratio
      path = []
      for (let i = b; i >= 0; i = parent[i]) path.push(i)
      path.reverse()
    }
  }
  return { accepted, edges, stretch, path }
}
export function traceSpanner(level: Case, epsilon = 0.65): Frame[] {
  const ps = sites(level),
    data = spanner(ps, epsilon)
  const nodes = namedSites(ps.map(xy))
  const base: Mark[] = []
  const frames: Frame[] = []
  for (let i = 0; i < data.edges.length; i++) {
    const [a, b] = data.edges[i],
      [na, nb] = data.accepted[i]
    const ab = line(xy(ps[a]), xy(ps[b]), 'accent')
    frames.push({
      line: 1,
      key: na.indices.length * nb.indices.length > 1,
      marks: [
        ...base,
        box(na, ps, 'active'),
        box(nb, ps, 'accent'),
        ab,
        ...nodes,
        text(365, 70, 'Representative edge'),
        text(365, 104, label(a) + ' — ' + label(b), 'accent'),
      ],
      message:
        'Add one representative edge for the pair {' + members(na) + '} × {' + members(nb) + '}.',
      values: [
        ['Edge count', String(i + 1)],
        ['Pairs covered here', String(na.indices.length * nb.indices.length)],
      ],
    })
    base.push(line(xy(ps[a]), xy(ps[b]), 'muted'))
  }
  const route = data.path.slice(1).map((v, i) => line(xy(ps[data.path[i]]), xy(ps[v]), 'active'))
  frames.push({
    line: 2,
    key: true,
    marks: [
      ...base,
      ...route,
      ...nodes,
      text(365, 70, 'Largest observed stretch'),
      text(365, 106, f(data.stretch), 'active'),
    ],
    message:
      'The highlighted path has the largest graph-distance / direct-distance ratio among these sites.',
    values: [
      ['Complete graph edges', String((ps.length * (ps.length - 1)) / 2)],
      ['Spanner edges', String(data.edges.length)],
      ['Certified upper bound', f(1 + epsilon)],
    ],
  })
  return frames
}
