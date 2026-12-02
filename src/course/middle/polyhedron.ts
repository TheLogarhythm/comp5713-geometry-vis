import { plus, times, side3 } from './space.ts'
import type { V3 } from './space.ts'
import type { Triangle } from './planar.ts'
type Facet = { tri: Triangle; conflicts: Set<number> }
export interface HullEvent {
  action: 'seed' | 'visible' | 'horizon' | 'cone' | 'interior'
  p: number
  triangles: Triangle[]
  visible: Triangle[]
  horizon: [number, number][]
  added: Triangle[]
  tested: number
}

export function hull3D(points: V3[]) {
  // This input begins with four affinely independent points, in general position.
  if (points.length < 4 || side3(points[0], points[1], points[2], points[3]) === 0)
    throw Error('The first four sites must span a tetrahedron.')
  const inside = times(0.25, points.slice(0, 4).reduce(plus, [0, 0, 0] as V3))
  const faceSide = (tri: Triangle, i: number) =>
    side3(points[tri[0]], points[tri[1]], points[tri[2]], points[i])
  const outward = (a: number, b: number, c: number): Triangle =>
    side3(points[a], points[b], points[c], inside) > 0 ? [a, c, b] : [a, b, c]
  const face = (tri: Triangle, candidates: Iterable<number>): Facet => ({
    tri,
    conflicts: new Set([...candidates].filter((i) => faceSide(tri, i) > 0)),
  })
  const rest = points.map((_, i) => i).slice(4)
  let faces = [
    [0, 1, 2],
    [1, 2, 3],
    [2, 3, 0],
    [3, 0, 1],
  ].map(([a, b, c]) => face(outward(a, b, c), rest))
  const events: HullEvent[] = [
    {
      action: 'seed',
      p: 3,
      triangles: faces.map((f) => f.tri),
      visible: [],
      horizon: [],
      added: [],
      tested: 0,
    },
  ]
  for (const p of rest) {
    const patch = faces.filter((f) => f.conflicts.has(p))
    const visible = patch.map((f) => f.tri)
    const borders: [number, number][] = []
    const added: Triangle[] = []
    let tested = 0
    const record = (action: HullEvent['action']) =>
      events.push({
        action,
        p,
        triangles: faces.map((f) => f.tri),
        visible,
        horizon: [...borders],
        added: [...added],
        tested,
      })
    if (!patch.length) {
      record('interior')
      continue
    }
    record('visible')
    const removed = new Set(patch),
      next = faces.filter((f) => !removed.has(f))
    for (const f of patch)
      for (let j = 0; j < 3; j++) {
        const a = f.tri[j],
          b = f.tri[(j + 1) % 3]
        const survivor = faces.find(
          (g) => g !== f && g.tri.includes(a) && g.tri.includes(b) && !removed.has(g),
        )
        if (!survivor) continue
        borders.push([a, b])
        const tri = outward(a, b, p)
        const candidates = new Set([...f.conflicts, ...survivor.conflicts].filter((i) => i > p))
        tested += candidates.size
        next.push(face(tri, candidates))
        added.push(tri)
      }
    record('horizon')
    faces = next
    record('cone')
  }
  return { events, facets: faces.map((f) => f.tri) }
}
