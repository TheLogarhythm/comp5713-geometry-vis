import type { Difficulty, Frame, Mark } from '../types.ts'
import { box, line, point, poly, type P } from './graphics.ts'

import { at, edgesFor, type Edge } from './segments.ts'
const left = 34,
  right = 555,
  top = 35,
  bottom = 300
const roof: Edge = { id: 'roof', a: [left, top], b: [right, top] },
  floor: Edge = { id: 'floor', a: [left, bottom], b: [right, bottom] }
type Decision = {
  type: 'leaf' | 'x' | 'y'
  cell?: Cell
  cut?: number
  edge?: Edge
  low?: Decision
  high?: Decision
}
export type Cell = { lo: number; hi: number; top: Edge; bottom: Edge; leaf: Decision }
export const signature = (c: Cell) => [c.lo, c.hi, c.top.id, c.bottom.id].join('/')
export const corners = (c: Cell): P[] => [
  [c.lo, at(c.top, c.lo)],
  [c.hi, at(c.top, c.hi)],
  [c.hi, at(c.bottom, c.hi)],
  [c.lo, at(c.bottom, c.lo)],
]
function cell(lo: number, hi: number, t: Edge, b: Edge): Cell {
  const leaf: Decision = { type: 'leaf' }
  const c = { lo, hi, top: t, bottom: b, leaf }
  leaf.cell = c
  return c
}
export function locate(root: Decision, p: P) {
  const decisions: string[] = []
  const visits: Decision[] = []
  let n = root
  while (n.type !== 'leaf') {
    visits.push(n)
    const takeLow = n.type === 'x' ? p[0] < n.cut! : p[1] < at(n.edge!, p[0])
    decisions.push(
      n.type === 'x'
        ? 'x ' + (takeLow ? '‹ ' : '≥ ') + n.cut
        : (takeLow ? 'above ' : 'on or below ') + n.edge!.id,
    )
    n = takeLow ? n.low! : n.high!
  }
  return { cell: n.cell!, decisions, visits }
}
export function buildMap(
  order: Edge[],
  observe?: (cells: Cell[], edge: Edge, touched: Cell[], root: Decision) => void,
) {
  const initial = cell(left, right, roof, floor),
    root = initial.leaf
  let cells = [initial]
  for (const edge of order) {
    // Enumerate the left-to-right zone. A neighbor-linked map can walk it after one endpoint search.
    const touched = cells
      .filter((c) => {
        const a = Math.max(edge.a[0], c.lo),
          b = Math.min(edge.b[0], c.hi)
        if (a >= b) return false
        const x = (a + b) / 2,
          y = at(edge, x)
        return at(c.top, x) < y && y < at(c.bottom, x)
      })
      .sort((a, b) => a.lo - b.lo)
    cells = cells.filter((c) => !touched.includes(c))
    let prevTop: Cell | undefined, prevBottom: Cell | undefined
    for (const old of touched) {
      const a = Math.max(edge.a[0], old.lo),
        b = Math.min(edge.b[0], old.hi)
      let above: Cell, below: Cell
      if (prevTop && prevTop.top === old.top && prevTop.hi === a) {
        above = prevTop
        above.hi = b
      } else {
        above = cell(a, b, old.top, edge)
        cells.push(above)
      }
      if (prevBottom && prevBottom.bottom === old.bottom && prevBottom.hi === a) {
        below = prevBottom
        below.hi = b
      } else {
        below = cell(a, b, edge, old.bottom)
        cells.push(below)
      }
      prevTop = above
      prevBottom = below
      let sub: Decision = { type: 'y', edge, low: above.leaf, high: below.leaf }
      if (b < old.hi) {
        const cap = cell(b, old.hi, old.top, old.bottom)
        cells.push(cap)
        sub = { type: 'x', cut: b, low: sub, high: cap.leaf }
      }
      if (a > old.lo) {
        const cap = cell(old.lo, a, old.top, old.bottom)
        cells.push(cap)
        sub = { type: 'x', cut: a, low: cap.leaf, high: sub }
      }
      // Incoming pointers all reference this object. Merged cells share their leaf object.
      delete old.leaf.cell
      Object.assign(old.leaf, sub)
    }
    observe?.(cells, edge, touched, root)
  }
  return { root, cells }
}
function canvas(edges: Edge[], cells: Cell[], selected?: Cell): Mark[] {
  const walls: Mark[] = cells.flatMap((c) => {
    const p = corners(c)
    return [line(p[0], p[3], 'muted', true), line(p[1], p[2], 'muted', true)]
  })
  return [
    box(left, top, right - left, bottom - top, 'soft'),
    ...(selected ? [poly(corners(selected), 'active')] : []),
    ...walls,
    ...edges.map((s) => line(s.a, s.b, 'ink')),
    ...edges.map((s) => point(s.a, s.id, 'ink')),
  ]
}
export function mapFrames(d: Difficulty, queryX = 353): Frame[] {
  const order = edgesFor(d)
  // Fisher–Yates with a fixed seed makes each displayed insertion order reproducible.
  let seed = d === 'simple' ? 17 : 5713
  for (let i = order.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor((seed / 4294967296) * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const placed: Edge[] = [],
    frames: Frame[] = [],
    q: P = [queryX, 185]
  const ids = new Map<Decision, string>()
  function descendants(roots: Decision[]) {
    const seen = new Set<Decision>()
    function visit(node: Decision) {
      if (seen.has(node)) return
      seen.add(node)
      if (node.low) visit(node.low)
      if (node.high) visit(node.high)
    }
    roots.forEach(visit)
    return [...seen]
  }
  function branches(node: Decision) {
    return node.low && node.high ? [node.low, node.high] : []
  }
  function id(node: Decision) {
    if (!ids.has(node)) ids.set(node, String(ids.size + 1))
    return ids.get(node)!
  }
  function history(full: Decision[], local: Decision[], focus: Decision[], caption: string) {
    // A small full graph gives context. Beyond this, show the current update or test.
    const showFull = full.length <= 10
    const displayed = [...new Set(showFull ? full : local)]
    const label = (node: Decision) => node.type === 'x' ? 'x < ' + node.cut + '?'
      : node.type === 'y' ? 'Above ' + node.edge!.id + '?'
      : 'Cell ' + id(node)
    return {
      title: showFull ? 'Search history DAG' : 'Search history DAG · current neighborhood',
      nodes: displayed.map((node) => ({
        id: id(node),
        label: label(node) + (displayed.some((other) => node !== other && label(node) === label(other))
          ? ' (' + id(node) + ')'
          : ''),
        children: branches(node).filter((child) => displayed.includes(child)).map(id),
      })),
      focus: focus.map(id),
      caption,
    }
  }
  function replacementHistory(root: Decision, replaced: Decision[], edge: Edge) {
    const full = descendants([root])
    full.forEach(id)
    const replacementNodes = descendants(replaced)
    const segmentTests = replacementNodes.filter((node) => node.edge === edge)
    for (const leaf of replacementNodes) {
      if (leaf.type !== 'leaf') continue
      const parents = segmentTests.filter((node) => branches(node).includes(leaf))
      if (parents.length < 2) continue
      const pair = parents.slice(0, 2)
      // Each test is in a different replacement. Showing its two direct branches
      // keeps the merged leaf and both neighboring pieces in one readable view.
      return history(full, [...pair, ...pair.flatMap(branches)], [...pair, leaf],
        'Two tests for ' + edge.id + ' both lead to Cell ' + id(leaf) +
        '. The pieces ' + (pair[0].low === leaf ? 'above' : 'below') +
        ' the segment merged across an old wall.')
    }
    const oldLeaf = replaced[0]
    return history(full, descendants([oldLeaf]), [oldLeaf],
      'One replaced leaf now starts at ' +
      (oldLeaf.type === 'x' ? 'the endpoint test x < ' + oldLeaf.cut : 'the test above ' + edge.id) +
      '. Its new branches lead to smaller cells.')
  }
  const map = buildMap(order, (cells, s, touched, root) => {
    placed.push(s)
    frames.push({
      line: 2,
      key: true,
      message:
        'Insert ' +
        s.id +
        ' through ' +
        touched.length +
        ' old cell' +
        (touched.length === 1 ? '' : 's') +
        '. Adjacent pieces with identical top and bottom become one cell.',
      structure: replacementHistory(root, touched.map((cell) => cell.leaf), s),
      marks: [...canvas(placed, cells), line(s.a, s.b, 'accent'), point(q, 'q', 'accent')],
      values: [
        ['Insertion order', placed.map((e) => e.id).join(' → ')],
        ['Current cells', String(cells.length)],
        ['Old leaves replaced', String(touched.length)],
      ],
    })
  })
  const path = locate(map.root, q)
  const fullHistory = descendants([map.root])
  path.decisions.forEach((decision, i) => {
    const current = path.visits[i]
    const next = path.visits[i + 1] ?? path.cell.leaf
    const otherParent = fullHistory.find((node) => node !== current && branches(node).includes(next))
    const outcome = current.type === 'x'
      ? (next === current.low ? 'q is left of the cut.' : 'q is on or right of the cut.')
      : (next === current.low ? 'q is strictly above the segment.' : 'q is on or below the segment.')
    const choice = current.type === 'x'
      ? 'The test separates x < ' + current.cut + ' from x ≥ ' + current.cut + '.'
      : 'The test separates above ' + current.edge!.id + ' from on or below it.'
    frames.push({
      line: 3,
      message: outcome + ' Follow the highlighted branch.',
      structure: history(fullHistory, [current, ...branches(current), ...(otherParent ? [otherParent] : [])],
        [current, next], choice + ' ' + outcome +
        (otherParent ? ' Another decision also reaches the highlighted destination.' : '')),
      marks: [...canvas(order, map.cells), point(q, 'q', 'accent')],
      values: [['Path', path.decisions.slice(0, i + 1).join(' → ')]],
    })
  })
  const leafParents = fullHistory.filter((node) => branches(node).includes(path.cell.leaf)).slice(0, 2)
  frames.push({
    line: 4,
    key: true,
    message: 'The search reached the leaf for the shaded trapezoid around q.',
    structure: history(fullHistory, [...leafParents, path.cell.leaf], [path.cell.leaf],
      'Cell ' + id(path.cell.leaf) + ' is shaded on the map.' +
      (leafParents.length > 1 ? ' Two different decisions shown here can reach it.' : '')),
    marks: [...canvas(order, map.cells, path.cell), point(q, 'q', 'accent')],
    values: [
      ['Ceiling / floor', path.cell.top.id + ' / ' + path.cell.bottom.id],
      ['Left / right x', path.cell.lo + ' / ' + path.cell.hi],
      ['Decisions', String(path.decisions.length)],
    ],
  })
  return frames
}

export function backwardFrames(d: Difficulty, queryX = 353): Frame[] {
  const input = edgesFor(d),
    q: P = [queryX, 185],
    full = buildMap(input),
    before = locate(full.root, q).cell
  const result: Frame[] = [],
    critical: string[] = []
  const boundaries = (cell: Cell) =>
    'x ' + cell.lo + '–' + cell.hi + ', ' + cell.top.id + ' above / ' + cell.bottom.id + ' below'
  for (const candidate of input) {
    const rest = input.filter((s) => s !== candidate),
      smaller = buildMap(rest),
      after = locate(smaller.root, q).cell
    const changed = signature(before) !== signature(after)
    if (changed) critical.push(candidate.id)
    result.push({
      line: changed ? 2 : 3,
      key: changed,
      message:
        'Treat ' +
        candidate.id +
        ' as the last insertion. Removing it ' +
        (changed ? 'changes' : 'preserves') +
        ' the cell containing q.',
      marks: [
        ...canvas(rest, smaller.cells, after),
        ...(changed ? corners(before).map((p, i, all) => line(p, all[(i + 1) % all.length], 'ink', true)) : []),
        line(candidate.a, candidate.b, 'accent', true),
        point(q, 'q', 'accent'),
      ],
      values: [
        ['Removed edge', candidate.id],
        ['Changed cell?', changed ? 'Yes' : 'No'],
        ['Full-map boundaries', boundaries(before)],
        ['Trial boundaries', boundaries(after)],
        ['Tested candidates', String(result.length + 1) + ' / ' + input.length],
      ],
    })
  }
  result.push({
    line: 4,
    key: true,
    message:
      'Every edge was equally likely to arrive last. Only a defining edge can change this query cell.',
    marks: [...canvas(input, full.cells, before), point(q, 'q', 'accent')],
    values: [
      ['Critical edges', critical.join(' · ') || 'None'],
      ['Conditional probability', critical.length + ' / ' + input.length],
      ['Upper bound', 'min(1, 4 / ' + input.length + ')'],
    ],
  })
  return result
}
