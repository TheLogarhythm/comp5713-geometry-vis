export type XY = readonly [number, number]
export type CirclePosition = 'inside' | 'on' | 'outside'

export function signedArea2(a: XY, b: XY, c: XY): number {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
}

// Translate p to the origin, then correct the determinant for the triangle's winding.
export function incirclePosition(a: XY, b: XY, c: XY, p: XY): CirclePosition {
  const winding = Math.sign(signedArea2(a, b, c))
  if (winding === 0) throw new Error('The circle is undefined for collinear sites.')
  const ax = a[0] - p[0],
    ay = a[1] - p[1]
  const bx = b[0] - p[0],
    by = b[1] - p[1]
  const cx = c[0] - p[0],
    cy = c[1] - p[1]
  const determinant =
    (ax * ax + ay * ay) * (bx * cy - by * cx) -
    (bx * bx + by * by) * (ax * cy - ay * cx) +
    (cx * cx + cy * cy) * (ax * by - ay * bx)
  const sign = winding * Math.sign(determinant)
  if (sign > 0) return 'inside'
  if (sign < 0) return 'outside'
  return 'on'
}
