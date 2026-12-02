export type P2 = [number, number]
export type Triangle = [number, number, number]
export type Circle = { center: P2; radius: number }

export function orient(a: P2, b: P2, c: P2) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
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
  if (Math.abs(det) < 1e-9) return
  const bb = bx * bx + by * by,
    cc = cx * cx + cy * cy
  const center: P2 = [a[0] + (bb * cy - by * cc) / det, a[1] + (bx * cc - bb * cx) / det]
  return { center, radius: distance(a, center) }
}

export function insideTriangle(p: P2, tri: Triangle, sites: P2[]) {
  const sides = [0, 1, 2].map((i) => orient(sites[tri[i]], sites[tri[(i + 1) % 3]], p))
  return sides.every((v) => v >= -1e-9) || sides.every((v) => v <= 1e-9)
}

export function emptyTriangles(sites: P2[]): Triangle[] {
  const triangles: Triangle[] = []
  for (let a = 0; a < sites.length; a++) {
    for (let b = a + 1; b < sites.length; b++) {
      for (let c = b + 1; c < sites.length; c++) {
        const disk = circumcircle(sites[a], sites[b], sites[c])
        if (!disk) continue
        const empty = sites.every(
          (p, i) => i === a || i === b || i === c || distance(p, disk.center) >= disk.radius - 1e-8,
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
    if (u <= 0 !== v <= 0) {
      const t = u / (u - v)
      result.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
    }
  }
  return result
}

// Construct the visible portion of a Voronoi cell by intersecting all nearest-site half-planes.
export function clippedCell(sites: P2[], index: number, window: P2[]) {
  return sites.reduce(
    (polygon, rival, j) => (j === index ? polygon : clipCloser(polygon, sites[index], rival)),
    window,
  )
}
