import { circumcircle, distance } from './planar.ts'
import type { Circle, P2 } from './planar.ts'
export type DiskEvent = {
  boundary: number[]
  point?: number
  disk?: Circle
  action: 'base' | 'inside' | 'outside' | 'done'
}

function boundaryDisk(sites: P2[], boundary: number[]): Circle | undefined {
  if (!boundary.length) return
  if (boundary.length === 1) return { center: sites[boundary[0]], radius: 0 }
  const [a, b, c] = boundary.map((i) => sites[i])
  if (c) return circumcircle(a, b, c)
  const center: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  return { center, radius: distance(center, a) }
}

// Replay a fixed permutation. Uniformly shuffle the order for the expected-time bound.
export function minimumDisk(sites: P2[]) {
  const events: DiskEvent[] = []
  function solve(count: number, boundary: number[]): Circle | undefined {
    if (!count || boundary.length === 3) {
      const disk = boundaryDisk(sites, boundary)
      events.push({ action: 'base', boundary, disk })
      return disk
    }
    const p = count - 1,
      disk = solve(count - 1, boundary)
    const inside = !!disk && distance(sites[p], disk.center) <= disk.radius + 1e-8
    events.push({ action: inside ? 'inside' : 'outside', point: p, boundary, disk })
    return inside ? disk : solve(count - 1, [...boundary, p])
  }
  const disk = solve(sites.length, [])
  const support = disk
    ? sites.flatMap((p, i) => (Math.abs(distance(p, disk.center) - disk.radius) < 1e-6 ? [i] : []))
    : []
  events.push({ action: 'done', boundary: support, disk })
  return { disk, support, events }
}
