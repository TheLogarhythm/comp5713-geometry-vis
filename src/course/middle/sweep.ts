import { circumcircle, orient } from './planar.ts'
import type { P2 } from './planar.ts'

export function beachY(p: P2, x: number, d: number) {
  const h = d - p[1]
  return (d + p[1]) / 2 - (x - p[0]) ** 2 / (2 * h)
}

export function breakpoint(a: P2, b: P2, d: number) {
  // Scanline and y coordinates increase down the screen. Across this root, b takes over from a.
  if (a[1] === b[1]) return (a[0] + b[0]) / 2
  const h = d - a[1],
    k = d - b[1]
  const A = h - k,
    B = 2 * (k * a[0] - h * b[0])
  const C = (a[1] - b[1]) * h * k - k * a[0] ** 2 + h * b[0] ** 2
  return (-B - Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A)
}

export type BeachEvent = {
  action: 'site' | 'circle'
  site: number
  d: number
  arcs: number[]
  index: number
  splitSite?: number
  center?: P2
  radius?: number
  triple?: number[]
}
// Site and circle events have distinct sweep heights in these general-position examples.
export function fortuneEvents(sites: P2[]) {
  const waiting = sites.map((_, i) => i).sort((a, b) => sites[a][1] - sites[b][1])
  const arcs: number[] = [],
    events: BeachEvent[] = []
  let height = -Infinity
  while (true) {
    // Recompute the live triples for the teaching trace. This also discards stale events.
    let next: { index: number; d: number; center: P2; radius: number } | undefined
    for (let j = 1; j + 1 < arcs.length; j++) {
      const [a, b, c] = arcs.slice(j - 1, j + 2).map((i) => sites[i])
      if (orient(a, b, c) <= 0) continue
      const circle = circumcircle(a, b, c)!
      const d = circle.center[1] + circle.radius
      if (d > height && (!next || d < next.d)) next = { index: j, d, ...circle }
    }
    const i = waiting[0]
    if (i !== undefined && (!next || sites[i][1] <= next.d)) {
      waiting.shift()
      height = sites[i][1]
      let index = 0
      let splitSite: number | undefined
      if (!arcs.length) arcs.push(i)
      else {
        let j = 0
        while (
          j + 1 < arcs.length &&
          sites[i][0] > breakpoint(sites[arcs[j]], sites[arcs[j + 1]], height)
        )
          j++
        splitSite = arcs[j]
        arcs.splice(j, 1, splitSite, i, splitSite)
        index = j + 1
      }
      events.push({ action: 'site', site: i, d: height, arcs: [...arcs], index, splitSite })
    } else if (next) {
      height = next.d
      const triple = arcs.slice(next.index - 1, next.index + 2)
      const [site] = arcs.splice(next.index, 1)
      events.push({
        action: 'circle',
        site,
        triple,
        d: height,
        center: next.center,
        radius: next.radius,
        arcs: [...arcs],
        index: next.index,
      })
    } else break
  }
  return events
}
