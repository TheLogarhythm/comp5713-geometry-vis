import { incirclePosition, signedArea2 } from '../../geometry/incircle.ts'

export type P2 = [number, number]
export type Triangle = [number, number, number]
export type Circle = { center: P2; radius: number }

export function orient(a: P2, b: P2, c: P2) {
  return signedArea2(a, b, c)
}

export function distance(a: P2, b: P2) {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

export function circumcircle(a: P2, b: P2, c: P2): Circle | undefined {
  const bx = b[0] - a[0],
    by = b[1] - a[1]
  const cx = c[0] - a[0],
    cy = c[1] - a[1]
  const det = 2 * (bx * cy - by * cx)
  if (det === 0) return
  const bb = bx * bx + by * by,
    cc = cx * cx + cy * cy
  const center: P2 = [a[0] + (bb * cy - by * cc) / det, a[1] + (bx * cc - bb * cx) / det]
  return { center, radius: distance(a, center) }
}

export function insideTriangle(p: P2, tri: Triangle, sites: P2[]) {
  const sides = [0, 1, 2].map((i) => orient(sites[tri[i]], sites[tri[(i + 1) % 3]], p))
  return sides.every((v) => v >= 0) || sides.every((v) => v <= 0)
}

// In general position the empty triples form a triangulation; cocircular triples can overlap.
export function emptyTriangles(sites: P2[]): Triangle[] {
  const triangles: Triangle[] = []
  for (let a = 0; a < sites.length; a++) {
    for (let b = a + 1; b < sites.length; b++) {
      for (let c = b + 1; c < sites.length; c++) {
        if (orient(sites[a], sites[b], sites[c]) === 0) continue
        const empty = sites.every(
          (p, i) =>
            i === a ||
            i === b ||
            i === c ||
            incirclePosition(sites[a], sites[b], sites[c], p) !== 'inside',
        )
        if (empty) triangles.push([a, b, c])
      }
    }
  }
  return triangles
}

export function clipCloser(poly: P2[], site: P2, rival: P2): P2[] {
  // A linear expression for |x-site|² − |x-rival|².
  const side = ([x, y]: P2) =>
    (rival[0] - site[0]) * (2 * x - rival[0] - site[0]) +
    (rival[1] - site[1]) * (2 * y - rival[1] - site[1])
  const result: P2[] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length]
    const u = side(a),
      v = side(b)
    if (u <= 0) result.push(a)
    if ((u < 0 && v > 0) || (u > 0 && v < 0)) {
      const t = u / (u - v)
      result.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
    }
  }
  return result
}

// A dual edge requires a common segment. A single equidistant corner is not enough.
export function clippedNeighbors(sites: P2[], owner: number, cell: P2[]) {
  return sites.flatMap((rival, i) => {
    if (owner === i) return []
    const onBisector = cell.map((p) => {
      const a = distance(p, sites[owner]),
        b = distance(p, rival)
      return Math.abs(a - b) <= 32 * Number.EPSILON * Math.max(a, b)
    })
    const shared = cell.some((p, j) => {
      const next = (j + 1) % cell.length
      return onBisector[j] && onBisector[next] && distance(p, cell[next]) > 0
    })
    return shared ? [i] : []
  })
}

// Construct the visible portion of a Voronoi cell by intersecting all nearest-site half-planes.
export function clippedCell(sites: P2[], index: number, window: P2[]) {
  return sites.reduce(
    (polygon, rival, j) => (j === index ? polygon : clipCloser(polygon, sites[index], rival)),
    window,
  )
}
