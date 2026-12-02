import { circumcircle, distance } from './planar.ts'
import { withinRadius } from './radius.ts'
import type { Circle, P2 } from './planar.ts'
export type DiskEvent = {
  boundary: number[]
  point?: number
  disk?: Circle
  action: 'base' | 'inside' | 'outside' | 'done'
}

type SupportedDisk = Circle & { support: number[] }

function boundaryDisk(sites: P2[], boundary: number[]): SupportedDisk | undefined {
  if (!boundary.length) return
  if (boundary.length === 1) return { center: sites[boundary[0]], radius: 0, support: boundary }
  const [a, b, c] = boundary.map((i) => sites[i])
  if (c) {
    const disk = circumcircle(a, b, c)
    if (!disk) throw Error('Three collinear constraints cannot define a circumcircle.')
    return { ...disk, support: boundary }
  }
  const center: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  return { center, radius: distance(center, a), support: boundary }
}

// Replay a fixed permutation. Uniformly shuffle the order for the expected-time bound.
export function minimumDisk(sites: P2[]) {
  const events: DiskEvent[] = []
  function solve(count: number, boundary: number[]): SupportedDisk | undefined {
    if (!count || boundary.length === 3) {
      const disk = boundaryDisk(sites, boundary)
      events.push({ action: 'base', boundary, disk })
      return disk
    }
    const p = count - 1,
      disk = solve(count - 1, boundary)
    const inside = !!disk && withinRadius(distance(sites[p], disk.center), disk.radius)
    events.push({ action: inside ? 'inside' : 'outside', point: p, boundary, disk })
    return inside ? disk : solve(count - 1, [...boundary, p])
  }
  const disk = solve(sites.length, [])
  const support = disk?.support ?? []
  events.push({ action: 'done', boundary: support, disk })
  return { disk, support, events }
}
