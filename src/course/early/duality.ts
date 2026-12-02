import type { Frame, Mark } from '../types.ts'
import { line, point, textAt, type P, type Difficulty } from './graphics.ts'

// A primal site (a,b) becomes y=ax-b. A nonvertical line becomes (slope, -intercept).
export function dualFrames(d: Difficulty, offset = 0): Frame[] {
  const sites: P[] =
    d === 'simple'
      ? [
          [-1, -0.8],
          [0.1, 1.25],
          [1.2, -0.4],
          [1.65, 0.96],
        ]
      : [
          [-1.7, -0.6],
          [-1.3, 1.05],
          [-0.8, -1.25],
          [-0.32, 0.63],
          [0.03, -0.15],
          [0.7, 1.33],
          [1.15, -0.96],
          [1.7, 0.49],
        ]
  sites[0] = [sites[0][0], sites[0][1] + offset / 100]
  const frames: Frame[] = []
  const primal = ([x, y]: P): P => [148 + 60 * x, 170 - 60 * y]
  const dual = ([x, y]: P): P => [447 + 56 * x, 170 - 44 * y]
  const visible: { i: number; j: number; m: number; b: number }[] = []
  // For a readable diagram, visit the intersection vertices inside the plotted dual window.
  for (let i = 0; i < sites.length; i++)
    for (let j = i + 1; j < sites.length; j++) {
      const [x, y] = sites[i],
        m = (sites[j][1] - y) / (sites[j][0] - x),
        b = y - m * x
      if (Math.abs(m) < 2.2 && Math.abs(b) < 2.8) visible.push({ i, j, m, b })
    }
  const labels = sites.map((_, i) => String.fromCharCode(65 + i))
  function clippedLine(
    m: number,
    b: number,
    maxX: number,
    maxY: number,
    project: (p: P) => P,
    tone: 'active' | 'muted' | 'accent',
  ): Mark {
    let lo = -maxX,
      hi = maxX
    if (m !== 0) {
      const u = (-maxY - b) / m,
        v = (maxY - b) / m
      lo = Math.max(lo, Math.min(u, v))
      hi = Math.min(hi, Math.max(u, v))
    }
    return line(project([lo, m * lo + b]), project([hi, m * hi + b]), tone)
  }
  visible.sort((a, b) => a.m - b.m)
  for (const e of visible) {
    const remaining = sites.filter((_, k) => k !== e.i && k !== e.j)
    const above = remaining.filter(([x, y]) => y > e.m * x + e.b).length,
      below = remaining.length - above
    const balanced = Math.abs(above - below) <= 1
    const marks: Mark[] = [
      textAt(32, 30, 'Primal sites'),
      textAt(328, 30, 'Dual lines'),
      line([296, 42], [296, 310], 'muted', true),
      clippedLine(e.m, e.b, 2.12, 2, primal, 'accent'),
      textAt(32, 313, 'Drag A vertically'),
      ...sites.map((p, i) => {
        const site = point(primal(p), labels[i], i === e.i || i === e.j ? 'active' : 'ink')
        if (i === 0) site.drag = { axis: 'y', unitsPerPixel: -100 / 60 }
        return site
      }),
      ...sites.map(([a, b], i) =>
        clippedLine(a, -b, 2.2, 2.85, dual, i === e.i || i === e.j ? 'active' : 'muted'),
      ),
      point(dual([e.m, -e.b]), labels[e.i] + labels[e.j], 'accent'),
    ]
    frames.push({
      line: balanced ? 3 : 2,
      key: balanced,
      marks,
      message:
        'The line through ' +
        labels[e.i] +
        labels[e.j] +
        ' has ' +
        above +
        ' sites above and ' +
        below +
        ' below.' +
        (balanced ? ' This pair bisects the remaining sites.' : ''),
      values: [
        ['Slope', e.m.toFixed(2)],
        ['Primal sites above', String(above)],
        ['Dual lines below the vertex', String(above)],
      ],
    })
  }
  return frames
}
