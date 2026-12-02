import { plus, minus, times, dot, cross, distance3 } from './space.ts'
import { withinRadius } from './radius.ts'
import type { V3 } from './space.ts'
export type Ball = { center: V3; radius: number; support: number[] }

function through(points: V3[], ids: number[]): Ball | undefined {
  const [a, b, c, d] = ids.map((i) => points[i])
  let offset: V3 = [0, 0, 0]
  if (b) {
    const u = minus(b, a)
    offset = times(0.5, u)
    if (c) {
      const v = minus(c, a),
        uv = cross(u, v),
        u2 = dot(u, u),
        v2 = dot(v, v)
      if (dot(uv, uv) === 0) return
      if (d) {
        const w = minus(d, a),
          det = dot(u, cross(v, w))
        if (det === 0) return
        offset = times(
          0.5 / det,
          plus(plus(times(u2, cross(v, w)), times(v2, cross(w, u))), times(dot(w, w), uv)),
        )
      } else {
        offset = times(0.5 / dot(uv, uv), plus(times(u2, cross(v, uv)), times(v2, cross(uv, u))))
      }
    }
  }
  const center = plus(a, offset)
  return { center, radius: distance3(a, center), support: ids }
}

// A 3D minimum ball has a support of at most four points. Enumerate only the small coreset.
export function exactBall(points: V3[], subset: number[]): Ball {
  let best: Ball | undefined
  function visit(ids: number[], start: number) {
    if (ids.length) {
      const ball = through(points, ids)
      if (
        ball &&
        (!best || ball.radius < best.radius) &&
        subset.every((i) => withinRadius(distance3(points[i], ball.center), ball.radius))
      )
        best = ball
    }
    if (ids.length < 4)
      for (let i = start; i < subset.length; i++) visit([...ids, subset[i]], i + 1)
  }
  visit([], 0)
  if (!best) throw Error('A nonempty coreset must have an enclosing ball')
  return best
}

export function growCoreset(points: V3[], epsilon: number) {
  if (!points.length || !Number.isFinite(epsilon) || epsilon <= 0)
    throw Error('Supply sites and a positive tolerance')
  const farthest = (c: V3) =>
    points.reduce((best, p, i) => (distance3(p, c) > distance3(points[best], c) ? i : best), 0)
  const other = farthest(points[0])
  const subset = other === 0 ? [0] : [0, other]
  const rounds: {
    subset: number[]
    ball: Ball
    farthest: number
    distance: number
    accepted: boolean
  }[] = []
  while (true) {
    const ball = exactBall(points, subset),
      p = farthest(ball.center)
    const d = distance3(ball.center, points[p]),
      accepted = withinRadius(d, (1 + epsilon) * ball.radius)
    rounds.push({ subset: [...subset], ball, farthest: p, distance: d, accepted })
    if (accepted) return rounds
    subset.push(p)
  }
}
