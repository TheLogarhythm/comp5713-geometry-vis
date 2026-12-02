export type Point = { x: number; y: number }
export type Circle = { x: number; y: number; radius: number }
export type Side = 'inside' | 'on' | 'outside'

export function orientation(a: Point, b: Point, c: Point): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
}

export function circumcircle(a: Point, b: Point, c: Point): Circle {
  const bx = b.x - a.x,
    by = b.y - a.y
  const cx = c.x - a.x,
    cy = c.y - a.y
  const divisor = 2 * orientation(a, b, c)
  if (divisor === 0) throw new Error('A circle needs three noncollinear sites.')
  const bb = bx * bx + by * by,
    cc = cx * cx + cy * cy
  const dx = (cy * bb - by * cc) / divisor
  const dy = (bx * cc - cx * bb) / divisor
  return { x: a.x + dx, y: a.y + dy, radius: Math.hypot(dx, dy) }
}

// Translate the opposite point to the origin before evaluating the determinant.
export function circleSide(a: Point, b: Point, c: Point, p: Point): Side {
  const winding = Math.sign(orientation(a, b, c))
  if (winding === 0) throw new Error('The circle is undefined for collinear sites.')
  const ax = a.x - p.x,
    ay = a.y - p.y
  const bx = b.x - p.x,
    by = b.y - p.y
  const cx = c.x - p.x,
    cy = c.y - p.y
  const det =
    (ax * ax + ay * ay) * (bx * cy - by * cx) -
    (bx * bx + by * by) * (ax * cy - ay * cx) +
    (cx * cx + cy * cy) * (ax * by - ay * bx)
  const sign = winding * Math.sign(det)
  if (sign > 0) return 'inside'
  if (sign < 0) return 'outside'
  return 'on'
}

export function isConvexCyclic(a: Point, b: Point, c: Point, d: Point): boolean {
  const turns = [
    orientation(a, b, c),
    orientation(b, c, d),
    orientation(c, d, a),
    orientation(d, a, b),
  ]
  return turns.every((turn) => turn > 0) || turns.every((turn) => turn < 0)
}

export function localEdgeFlip(a: Point, b: Point, c: Point, d: Point) {
  if (!isConvexCyclic(a, b, c, d)) {
    throw new Error('Place four distinct vertices in strictly convex cyclic order.')
  }
  const firstCircle = circumcircle(a, b, c)
  const position = circleSide(a, b, c, d)
  const diagonal = position === 'inside' ? 'BD' : 'AC'
  const finalCircle = diagonal === 'BD' ? circumcircle(a, b, d) : firstCircle
  const finalPosition = diagonal === 'BD' ? circleSide(a, b, d, c) : position
  return { position, diagonal, firstCircle, finalCircle, finalPosition }
}
