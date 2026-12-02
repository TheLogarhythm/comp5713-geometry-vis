import type { Frame, Mark } from '../types.ts'
import { line, point, box, name, type P, type Difficulty } from './graphics.ts'
import { rangeSites } from './sites.ts'

export function kdBuild(d: Difficulty): Frame[] {
  const sites = rangeSites(d),
    cuts: Mark[] = [],
    frames: Frame[] = []
  type Bounds = [number, number, number, number]
  type Item = (typeof sites)[number]
  const by = (axis: 0 | 1) => (a: Item, b: Item) =>
    a.p[axis] - b.p[axis] || a.p[1 - axis] - b.p[1 - axis]
  function step(xs: Item[], ys: Item[], [left, top, right, bottom]: Bounds, depth: number) {
    const axis = (depth % 2) as 0 | 1,
      active = axis === 0 ? xs : ys
    const draw = (msg: string, row: number) => {
      frames.push({
        line: row,
        message: msg,
        key: active.length > 1,
        marks: [
          box(left, top, right - left, bottom - top, 'soft'),
          ...cuts,
          ...sites.map((s, i) => point(s.p, name(i), active.includes(s) ? 'active' : 'muted')),
        ],
        values: [
          ['Split coordinate', axis === 0 ? 'x' : 'screen y'],
          ['Depth', String(depth)],
          ['Sites in cell', active.map((p) => p.id).join(' · ')],
        ],
      })
    }
    if (active.length === 1) {
      draw('Store ' + active[0].id + ' in a leaf.', 1)
      return
    }
    const m = Math.ceil(active.length / 2),
      value = active[m - 1].p[axis]
    // Sets use site identities, so partitioning the companion sorted list takes one scan.
    const low = new Set(active.slice(0, m)),
      lo = (s: Item) => low.has(s),
      hi = (s: Item) => !low.has(s)
    const split: P = axis === 0 ? [value, top] : [left, value],
      end: P = axis === 0 ? [value, bottom] : [right, value]
    cuts.push(line(split, end, 'active'))
    draw(
      'Cut at the median coordinate of ' +
        active[m - 1].id +
        '. Keep the axis orders in both children.',
      2,
    )
    step(
      xs.filter(lo),
      ys.filter(lo),
      axis === 0 ? [left, top, value, bottom] : [left, top, right, value],
      depth + 1,
    )
    step(
      xs.filter(hi),
      ys.filter(hi),
      axis === 0 ? [value, top, right, bottom] : [left, value, right, bottom],
      depth + 1,
    )
  }
  step([...sites].sort(by(0)), [...sites].sort(by(1)), [27, 22, 561, 319], 0)
  frames.push({
    line: 4,
    key: true,
    message:
      'Every site occupies one leaf. Each split is clipped to the bounds of its parent cell.',
    marks: [...cuts, ...sites.map((s) => point(s.p, s.id))],
    values: [
      ['Leaves', String(sites.length)],
      ['Internal splits', String(cuts.length)],
    ],
  })
  return frames
}
