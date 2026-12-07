import { circumcircle, distance } from './planar.ts'
import { withinRadius } from './radius.ts'
import type { Circle, P2 } from './planar.ts'
export type DiskEvent = {
  call: number
  callsStarted: number
  boundary: number[]
  point?: number
  disk?: Circle
  action: 'descend' | 'base' | 'inside' | 'outside' | 'done'
}

export type DiskCall = {
  count: number
  boundary: number[]
  parent?: number
  children: number[]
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
  const calls: DiskCall[] = []
  function solve(count: number, boundary: number[], parent?: number): SupportedDisk | undefined {
    const call = calls.length
    calls.push({ count, boundary, parent, children: [] })
    if (parent !== undefined) calls[parent].children.push(call)
    const record = (action: DiskEvent['action'], disk?: Circle, point?: number) =>
      events.push({ call, callsStarted: calls.length, action, boundary, disk, point })
    if (!count || boundary.length === 3) {
      const disk = boundaryDisk(sites, boundary)
      record('base', disk)
      return disk
    }
    const p = count - 1
    record('descend', undefined, p)
    const disk = solve(count - 1, boundary, call)
    const inside = !!disk && withinRadius(distance(sites[p], disk.center), disk.radius)
    record(inside ? 'inside' : 'outside', disk, p)
    return inside ? disk : solve(count - 1, [...boundary, p], call)
  }
  const disk = solve(sites.length, [])
  const support = disk?.support ?? []
  events.push({ call: 0, callsStarted: calls.length, action: 'done', boundary: support, disk })
  return { disk, support, events, calls }
}
