import type { Difficulty, Frame, Mark } from '../types.ts'
import { name, line, point, type P } from './graphics.ts'

export type Segment = { a: P; b: P; id: string }
type Event = { kind: 'start' | 'finish' | 'cross'; p: P; s: Segment; t?: Segment }

export function intersection(s: Segment, t: Segment): P | null {
  const [ax, ay] = s.a,
    [bx, by] = s.b,
    [cx, cy] = t.a,
    [dx, dy] = t.b
  const ux = bx - ax,
    uy = by - ay,
    vx = dx - cx,
    vy = dy - cy
  const det = ux * vy - uy * vx
  if (!det) return null
  const a = ((cx - ax) * vy - (cy - ay) * vx) / det,
    b = ((cx - ax) * uy - (cy - ay) * ux) / det
  return a > 0 && a < 1 && b > 0 && b < 1 ? [ax + a * ux, ay + a * uy] : null
}
export function sweepInput(d: Difficulty): Segment[] {
  const pairs: [P, P][] = [
    [
      [83, 42],
      [457, 278],
    ],
    [
      [440, 62],
      [116, 300],
    ],
    [
      [215, 104],
      [355, 234],
    ],
  ]
  if (d === 'challenge')
    pairs.push(
      [
        [61, 75],
        [504, 220],
      ],
      [
        [493, 97],
        [244, 288],
      ],
      [
        [160, 33],
        [180, 269],
      ],
      [
        [310, 48],
        [397, 309],
      ],
    )
  return pairs.map(([a, b], i) => ({ a, b, id: name(i) }))
}
const key = (e: Event) => e.kind + ':' + [e.s.id, e.t?.id ?? ''].sort().join('')
const caption = (e: Event) =>
  e.kind === 'cross' ? e.s.id + '×' + e.t!.id : (e.kind === 'start' ? '+' : '−') + e.s.id
const xAt = (s: Segment, y: number) =>
  s.a[0] + ((s.b[0] - s.a[0]) * (y - s.a[1])) / (s.b[1] - s.a[1])
export function sweepFrames(d: Difficulty): Frame[] {
  const sites = sweepInput(d),
    frames: Frame[] = [],
    active: Segment[] = [],
    found: Event[] = []
  const queue: Event[] = sites.flatMap(
    (s) =>
      [
        { kind: 'start', p: s.a, s },
        { kind: 'finish', p: s.b, s },
      ] as Event[],
  )
  const scheduled = new Set(queue.map(key))
  const sortQueue = () => queue.sort((a, b) => a.p[1] - b.p[1] || a.p[0] - b.p[0])
  while (queue.length) {
    sortQueue()
    const event = queue.shift()!,
      { s, p } = event
    const oldNeighbors = new Set(
      active.slice(1).map((t, i) => [active[i].id, t.id].sort().join('')),
    )
    if (event.kind === 'start') active.push(s)
    if (event.kind === 'finish') active.splice(active.indexOf(s), 1)
    if (event.kind === 'cross') found.push(event)
    // The fixed scenes have distinct event heights. A positive infinitesimal orders ties by slope.
    active.sort((a, b) => {
      const delta = xAt(a, p[1]) - xAt(b, p[1])
      return Math.abs(delta) > 1e-8
        ? delta
        : (a.b[0] - a.a[0]) / (a.b[1] - a.a[1]) - (b.b[0] - b.a[0]) / (b.b[1] - b.a[1])
    })
    const added: string[] = []
    for (let i = 1; i < active.length; i++) {
      const u = active[i - 1],
        v = active[i]
      if (oldNeighbors.has([u.id, v.id].sort().join(''))) continue
      const q = intersection(u, v)
      if (!q || q[1] <= p[1] + 1e-8) continue
      const next: Event = { kind: 'cross', p: q, s: u, t: v }
      if (!scheduled.has(key(next))) {
        queue.push(next)
        scheduled.add(key(next))
        added.push(caption(next))
      }
    }
    sortQueue()
    const marks: Mark[] = [
      ...sites.map((t) => line(t.a, t.b, active.includes(t) ? 'active' : 'muted')),
      ...sites.map((t) => point(t.a, t.id, 'muted')),
      ...found.map((e) => point(e.p, '', 'accent')),
      line([35, p[1]], [562, p[1]], 'accent', true),
      point(p, '', 'active'),
    ]
    const verb =
      event.kind === 'cross'
        ? 'Report the crossing and swap the two segments in left-to-right order.'
        : event.kind === 'start'
          ? 'Add the segment to the left-to-right order and check its new neighbors.'
          : 'Remove the segment and check the pair that becomes adjacent.'
    frames.push({
      line: event.kind === 'cross' ? 3 : event.kind === 'start' ? 1 : 2,
      key: event.kind === 'cross',
      marks,
      message:
        caption(event) + '. ' + verb + (added.length ? ' Schedule ' + added.join(', ') + '.' : ''),
      values: [
        ['Left-to-right order', active.map((t) => t.id).join(' · ') || 'Empty'],
        ['Next events', queue.slice(0, 6).map(caption).join('  ') || 'Empty'],
        ['Crossings reported', String(found.length)],
      ],
    })
  }
  frames.push({
    line: 4,
    key: true,
    message: 'The queue is empty. Every segment pair that crosses has been reported once.',
    marks: [
      ...sites.map((s) => line(s.a, s.b, 'muted')),
      ...found.map((e) => point(e.p, '', 'active')),
    ],
    values: [['Crossings reported', String(found.length)]],
  })
  return frames
}
