export type V3 = [number, number, number]
export const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const minus = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const times = (s: number, a: V3): V3 => [s * a[0], s * a[1], s * a[2]]
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export const length = (a: V3) => Math.hypot(...a)
export const distance3 = (a: V3, b: V3) => length(minus(a, b))
export function side3(a: V3, b: V3, c: V3, p: V3) {
  return dot(cross(minus(b, a), minus(c, a)), minus(p, a))
}
