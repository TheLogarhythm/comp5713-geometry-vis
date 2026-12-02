import { emptyTriangles } from './planar.ts'
import type { P2 } from './planar.ts'
import type { V3 } from './space.ts'

export function liftPoint(x: number, y: number): V3 {
  return [x, y, x * x + y * y]
}

export function lowerLiftedFacets(sites: P2[]) {
  const points = sites.map(([x, y]) => liftPoint(x, y))
  // Plane-to-paraboloid height equals signed squared distance to the projected circumcircle.
  // In general position each empty triangle is exactly one downward supporting facet.
  const facets = emptyTriangles(sites)
  return { points, facets }
}
