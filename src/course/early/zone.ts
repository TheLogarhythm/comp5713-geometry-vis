import type { Difficulty, Frame, Mark } from '../types.ts'
import { clip, area, line, poly, type P } from './graphics.ts'

type L = { m: number; b: number }
const side = (l: L, [x, y]: P) => y - l.m * x - l.b
const rectangle: P[] = [
  [28, 32],
  [566, 32],
  [566, 310],
  [28, 310],
]
function visibleLine(l: L): [P, P] {
  const hits: P[] = []
  for (let i = 0; i < 4; i++) {
    const a = rectangle[i],
      b = rectangle[(i + 1) % 4],
      u = side(l, a),
      v = side(l, b)
    if (u * v < 0) {
      const t = u / (u - v)
      hits.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
    }
  }
  return [hits[0], hits[1]]
}
export function zoneFrames(d: Difficulty): Frame[] {
  const lines: L[] = [
    { m: 0.24, b: 74 },
    { m: -0.32, b: 265 },
    { m: 0.02, b: 154 },
  ]
  if (d === 'challenge')
    lines.push({ m: 0.47, b: 12 }, { m: -0.07, b: 214 }, { m: -0.48, b: 293 }, { m: 0.16, b: 139 })
  let faces: P[][] = [rectangle]
  const inserted: L[] = [],
    frames: Frame[] = []
  for (const next of lines) {
    const crossed = faces.filter(
      (f) => f.some((p) => side(next, p) > 1e-7) && f.some((p) => side(next, p) < -1e-7),
    )
    const base: Mark[] = [
      ...inserted.map((l) => line(...visibleLine(l), 'muted')),
      line(...visibleLine(next), 'accent', true),
    ]
    frames.push({
      line: 1,
      key: true,
      message:
        'The incoming line crosses ' +
        crossed.length +
        (crossed.length === 1 ? ' face.' : ' faces.') + ' The shaded faces form its zone.',
      marks: [...crossed.map((f) => poly(f, 'soft')), ...base],
      values: [
        ['Lines before insertion', String(inserted.length)],
        ['Zone faces', String(crossed.length)],
        ['Zone boundary incidences', String(crossed.reduce((n, f) => n + f.length, 0))],
      ],
    })
    const split = crossed
      .flatMap((f) => [clip(f, (p) => side(next, p)), clip(f, (p) => -side(next, p))])
      .filter((f) => area(f) > 1e-6)
    faces = [...faces.filter((f) => !crossed.includes(f)), ...split]
    inserted.push(next)
    frames.push({
      line: 2,
      message: 'The incoming line splits each shaded face in two. The total number of faces increases by ' + crossed.length + '.',
      marks: [...inserted.map((l) => line(...visibleLine(l), 'active'))],
      values: [['Faces in the window', String(faces.length)]],
    })
  }
  return frames
}
