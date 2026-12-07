import type { Frame, Mark } from '../types'
import { line, norm, point, text, type Case, type Point } from './draw.ts'

type Ellipse = { a: number; b: number; index: number }
const mix = (p: Point, q: Point, t: number): Point => ({
  x: p.x + t * (q.x - p.x),
  y: p.y + t * (q.y - p.y),
})

function crossings(p: Point, q: Point, e: Ellipse) {
  const dx = (q.x - p.x) / e.a,
    dy = (q.y - p.y) / e.b,
    x = p.x / e.a,
    y = p.y / e.b
  const A = dx * dx + dy * dy,
    B = 2 * (x * dx + y * dy),
    C = x * x + y * y - 1,
    disc = B * B - 4 * A * C
  if (disc < 0) return []
  return [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)].filter(
    (t) => t > 0 && t < 1,
  )
}
export function sampleBands(rho: number, k: number, epsilon: number) {
  // Source and target are at (−½,0) and (½,0); their geodesic distance is one.
  const ellipses: Ellipse[] = []
  for (let index = 0; index <= Math.ceil(Math.log2(rho)); index++) {
    const a = (2 * rho) / (3 * 2 ** index)
    if (a > 0.5) ellipses.push({ index, a, b: Math.sqrt(a * a - 0.25) })
  }
  const outer = ellipses[0]
  const p = { x: -outer.a * 1.08, y: -0.12 * outer.b },
    q = { x: outer.a * 1.08, y: 0.27 * outer.b }
  const cuts = [0, 1, ...ellipses.flatMap((e) => crossings(p, q, e))].sort((a, b) => a - b)
  const segments: {
    from: Point
    to: Point
    zone: number
    delta: number
    count: number
    pitch: number
  }[] = []
  for (let i = 1; i < cuts.length; i++) {
    const from = mix(p, q, cuts[i - 1]),
      to = mix(p, q, cuts[i]),
      m = mix(from, to, 0.5)
    const containing = ellipses.filter((e) => (m.x / e.a) ** 2 + (m.y / e.b) ** 2 <= 1)
    if (!containing.length || norm(from, to) < 1e-12) continue
    const zone = containing[containing.length - 1].index
    const delta = epsilon / (2 ** (zone + 1) * 6 * k)
    const count = Math.ceil(norm(from, to) / delta)
    segments.push({ from, to, zone, delta, count, pitch: norm(from, to) / count })
  }
  return { p, q, ellipses, segments }
}
export function traceSpacing(level: Case, epsilon = 0.6): Frame[] {
  const rho = level === 'simple' ? 2 : 6,
    k = level === 'simple' ? 8 : 20
  const { p, q, ellipses, segments } = sampleBands(rho, k, epsilon)
  const scale = Math.min(485 / (2 * ellipses[0].a), 235 / (2 * ellipses[0].b))
  const xy = (p: Point) => ({ x: 300 + scale * p.x, y: 156 + scale * p.y })
  const outlines: Mark[] = ellipses.map((e) => ({
    kind: 'path',
    tone: 'muted',
    dash: true,
    points: Array.from({ length: 81 }, (_, i) => {
      const m = xy({ x: e.a * Math.cos((i * Math.PI) / 40), y: e.b * Math.sin((i * Math.PI) / 40) })
      return [m.x, m.y]
    }),
  }))
  const base: Mark[] = [
    ...outlines,
    line(xy(p), xy(q), 'muted'),
    point(xy({ x: -0.5, y: 0 }), 's'),
    point(xy({ x: 0.5, y: 0 }), 't'),
  ]
  const frames: Frame[] = [
    {
      line: 0,
      key: false,
      marks: base,
      message:
        'Every dashed ellipse has foci s and t. The outer ellipse bounds the region to sample, and the slanted line is the mesh edge being sampled.',
      values: [
        ['Cost anisotropy ρ', String(rho)],
        ['Link budget k', String(k)],
      ],
    },
  ]
  const saved: Mark[] = []
  for (const seg of segments) {
    const ends = [point(xy(seg.from), '', 'accent'), point(xy(seg.to), '', 'accent')]
    frames.push({
      line: 1,
      marks: [...base, ...saved, line(xy(seg.from), xy(seg.to), 'accent'), ...ends],
      message:
        'The highlighted endpoints are consecutive ellipse crossings. The segment between them lies in band ' + seg.zone + ' (band 0 is outermost).',
    })
    const displayed = Math.min(14, seg.count)
    const ticks = Array.from({ length: displayed + 1 }, (_, j) =>
      point(
        xy(mix(seg.from, seg.to, Math.round((j * seg.count) / displayed) / seg.count)),
        '',
        'active',
      ),
    )
    frames.push({
      line: 2,
      key: true,
      marks: [
        ...base,
        ...saved,
        ...ticks,
        text(45, 309, 'Dots show up to 15 sample positions per piece.'),
      ],
      message:
        'Divide this piece into ' + seg.count + ' equal intervals. The step is ' + seg.pitch.toPrecision(3) +
        ', within the band’s limit of ' + seg.delta.toPrecision(3) + '. Inner bands use tighter spacing.',
      values: [
        ['Band', String(seg.zone)],
        ['Intervals on this piece', String(seg.count)],
        ['Maximum pitch', seg.delta.toPrecision(3)],
      ],
    })
    saved.push(...ticks)
  }
  return frames
}
