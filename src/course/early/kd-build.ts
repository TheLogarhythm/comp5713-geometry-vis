import type { Difficulty, Frame, Mark } from '../types.ts'
import { line, point, box, name, type P } from './graphics.ts'
import { rangeSites } from './sites.ts'

export function kdBuild(d: Difficulty): Frame[] {
  const sites = rangeSites(d),
    cuts: Mark[] = [],
    frames: Frame[] = []
  const nodes: NonNullable<Frame['structure']>['nodes'] = [{ id: 'root', label: 'Root', children: [] }]
  const structure = (focus: string[], caption: string) => ({
    title: 'K-d tree',
    nodes: nodes.map((node) => ({ ...node })),
    focus,
    caption,
  })
  type Bounds = [number, number, number, number]
  type Item = (typeof sites)[number]
  const by = (axis: 0 | 1) => (a: Item, b: Item) =>
    a.p[axis] - b.p[axis] || a.p[1 - axis] - b.p[1 - axis]
  function step(xs: Item[], ys: Item[], [left, top, right, bottom]: Bounds, depth: number, id: string) {
    const axis = (depth % 2) as 0 | 1,
      active = axis === 0 ? xs : ys
    const node = nodes.find((entry) => entry.id === id)!
    const draw = (msg: string, row: number) => {
      frames.push({
        line: row,
        message: msg,
        key: active.length > 1,
        structure: structure([id], active.length === 1
          ? 'The highlighted leaf stores the site in the shaded cell.'
          : 'The highlighted decision splits the shaded cell. Its children are the two resulting cells.'),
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
      node.label = active[0].id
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
    node.label = (axis === 0 ? 'x' : 'y') + ' = ' + value
    const lowId = id + 'L', highId = id + 'R'
    node.children = [lowId, highId]
    nodes.push(
      { id: lowId, label: m + ' sites', children: [] },
      { id: highId, label: (active.length - m) + ' sites', children: [] },
    )
    draw(
      `Cut through ${active[m - 1].id} at ${axis === 0 ? 'x' : 'screen y'} = ${value}. ` +
        `The ${axis === 0 ? 'left' : 'top'} cell gets ${active.slice(0, m).map((s) => s.id).join(', ')}. ` +
        `The ${axis === 0 ? 'right' : 'bottom'} cell gets ${active.slice(m).map((s) => s.id).join(', ')}.`,
      2,
    )
    step(
      xs.filter(lo),
      ys.filter(lo),
      axis === 0 ? [left, top, value, bottom] : [left, top, right, value],
      depth + 1,
      lowId,
    )
    step(
      xs.filter(hi),
      ys.filter(hi),
      axis === 0 ? [value, top, right, bottom] : [left, value, right, bottom],
      depth + 1,
      highId,
    )
  }
  const xs = [...sites].sort(by(0))
  const ys = [...sites].sort(by(1))
  frames.push({
    line: 0,
    message: 'Start with all ' + sites.length + ' sites in one cell. Sort them left to right for x and top to bottom for screen y. Use the x order for the first cut.',
    structure: structure(['root'], 'The root contains every site. Its first split will create two child cells.'),
    marks: sites.map((s) => point(s.p, s.id)),
    values: [
      ['Order by x', xs.map((s) => s.id).join(' · ')],
      ['Order by screen y', ys.map((s) => s.id).join(' · ')],
    ],
  })
  step(xs, ys, [27, 22, 561, 319], 0, 'root')
  frames.push({
    line: 4,
    key: true,
    message:
      'Every site occupies one leaf. Each split is clipped to the bounds of its parent cell.',
    structure: structure([], 'Each internal node names a cut. Each leaf names its site.'),
    marks: [...cuts, ...sites.map((s) => point(s.p, s.id))],
    values: [
      ['Leaves', String(sites.length)],
      ['Internal splits', String(cuts.length)],
    ],
  })
  return frames
}
