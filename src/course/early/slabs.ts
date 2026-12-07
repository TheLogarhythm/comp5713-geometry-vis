import type { Difficulty, Frame, Mark } from '../types.ts'
import { edgesFor, at } from './segments.ts'
import { box, line, point, type P } from './graphics.ts'

// Store the edges crossing each open slab in top-to-bottom order.
export function slabFrames(d: Difficulty, queryX = 340): Frame[] {
  const segments = edgesFor(d),
    q: P = [queryX, 185],
    xs = [34, ...segments.flatMap((s) => [s.a[0], s.b[0]]).sort((a, b) => a - b), 555]
  const lists = xs.slice(1).map((end, i) => {
    const mid = (xs[i] + end) / 2
    return segments
      .filter((s) => s.a[0] < mid && mid < s.b[0])
      .sort((a, b) => at(a, mid) - at(b, mid))
  })
  const frames: Frame[] = []
  function emit(
    row: number,
    message: string,
    lo: number,
    hi: number,
    extra: Mark[],
    values: [string, string][],
    key = false,
  ) {
    frames.push({
      line: row,
      message,
      key,
      values,
      marks: [
        box(lo, 35, hi - lo, 265, 'soft'),
        ...xs.map((x) => line([x, 35], [x, 300], 'muted', true)),
        ...segments.map((s) => line(s.a, s.b, 'ink')),
        ...segments.map((s) => point(s.a, s.id, 'ink')),
        ...extra,
        point(q, 'q', 'accent'),
      ],
    })
  }
  let lo = 0,
    hi = xs.length - 1
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1
    emit(
      1,
      'Compare q with the highlighted cut at x = ' + xs[m] + '. Search continues on its ' + (queryX < xs[m] ? 'left' : 'right') + ' side.',
      xs[lo],
      xs[hi],
      [line([xs[m], 35], [xs[m], 300], 'active')],
      [['x comparison', queryX + (queryX < xs[m] ? ' < ' : ' ≥ ') + xs[m]]],
    )
    if (queryX < xs[m]) hi = m
    else lo = m
  }
  const list = lists[lo],
    order = list.map((s) => s.id).join(' · ') || 'Empty',
    xLo = xs[lo],
    xHi = xs[lo + 1]
  emit(
    2,
    'The query lies in the highlighted slab. Its edge order is constant.',
    xLo,
    xHi,
    [],
    [['Edges from top to bottom', order]],
    true,
  )
  let a = 0,
    b = list.length
  while (a < b) {
    const m = (a + b) >> 1,
      s = list[m],
      y = at(s, q[0])
    emit(
      3,
      'At the query x, q is ' + (q[1] < y ? 'above' : 'on or below') + ' edge ' + s.id + '. Search continues in the ' + (q[1] < y ? 'upper' : 'lower') + ' part of the catalog.',
      xLo,
      xHi,
      [line(s.a, s.b, 'accent')],
      [
        ['Compared edge', s.id],
        ['Side', q[1] < y ? 'Above' : 'Below or on'],
      ],
    )
    if (q[1] < y) b = m
    else a = m + 1
  }
  emit(
    4,
    'Neighboring edges identify the vertical interval containing q.',
    xLo,
    xHi,
    list.slice(Math.max(a - 1, 0), a + 1).map((s) => line(s.a, s.b, 'active')),
    [
      ['Ceiling', list[a - 1]?.id ?? 'Box top'],
      ['Floor', list[a]?.id ?? 'Box bottom'],
      ['Stored edge entries', String(lists.reduce((n, l) => n + l.length, 0))],
    ],
    true,
  )
  return frames
}
