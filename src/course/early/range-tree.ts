import type { Difficulty, Frame, Mark } from '../types.ts'
import { box, point } from './graphics.ts'
import { rangeSites, type Site } from './sites.ts'

type Node = { id: string; lo: number; hi: number; ys: Site[]; left?: Node; right?: Node }
function tree(sorted: Site[], id = 'root'): Node {
  const mid = Math.ceil(sorted.length / 2)
  const node: Node = {
    id,
    lo: sorted[0].p[0],
    hi: sorted[sorted.length - 1].p[0],
    ys: [...sorted].sort((a, b) => a.p[1] - b.p[1]),
  }
  if (sorted.length > 1) {
    node.left = tree(sorted.slice(0, mid), id + 'L')
    node.right = tree(sorted.slice(mid), id + 'R')
  }
  return node
}
function lowerBound(ys: Site[], y: number, strict = false) {
  let lo = 0,
    hi = ys.length
  while (lo < hi) {
    const m = (lo + hi) >> 1
    if (strict ? ys[m].p[1] <= y : ys[m].p[1] < y) lo = m + 1
    else hi = m
  }
  return lo
}
export function rangeTreeFrames(d: Difficulty, queryLeft = 118): Frame[] {
  const sites = rangeSites(d),
    root = tree([...sites].sort((a, b) => a.p[0] - b.p[0]))
  const x0 = queryLeft,
    x1 = queryLeft + 238,
    y0 = 105,
    y1 = 230
  const frames: Frame[] = [],
    output: Site[] = []
  const nodes: NonNullable<Frame['structure']>['nodes'] = []
  function list(node: Node) {
    nodes.push({
      id: node.id,
      label: node.lo === node.hi ? node.ys[0].id : node.lo + '–' + node.hi,
      children: node.left && node.right ? [node.left.id, node.right.id] : [],
    })
    if (node.left) list(node.left)
    if (node.right) list(node.right)
  }
  list(root)
  function frame(node: Node, line: number, message: string, key = false) {
    const marks: Mark[] = [
      box(node.lo - 4, 30, node.hi - node.lo + 8, 275, 'soft'),
      box(x0, y0, x1 - x0, y1 - y0, 'accent'),
      ...sites.map((s) =>
        point(s.p, s.id, output.includes(s) ? 'active' : node.ys.includes(s) ? 'ink' : 'muted'),
      ),
    ]
    frames.push({
      marks,
      structure: {
        title: 'Primary x-tree',
        nodes,
        focus: [node.id],
        caption: 'The highlighted node owns the shaded x interval. Its y order is listed with the frame.',
      },
      line,
      message,
      key,
      values: [
        ['Query bounds', `x = [${x0}, ${x1}], y = [${y0}, ${y1}]`],
        ['Node x interval', '[' + node.lo + ', ' + node.hi + ']'],
        ['Secondary order', node.ys.map((s) => s.id).join(' · ')],
        ['Reported sites', output.map((s) => s.id).join(' · ') || 'None'],
      ],
    })
  }
  function visit(node: Node) {
    if (node.hi < x0 || node.lo > x1) {
      frame(node, 1, 'This node lies completely outside the query in x. Skip all its sites.')
      return
    }
    if (x0 <= node.lo && node.hi <= x1) {
      frame(
        node,
        2,
        'This entire x interval is inside the query. Use the node’s y-sorted catalog without visiting its children.',
        true,
      )
      const i = lowerBound(node.ys, y0),
        j = lowerBound(node.ys, y1, true)
      output.push(...node.ys.slice(i, j))
      frame(
        node,
        3,
        `Find the first y ≥ ${y0} and the first y > ${y1}. ${i === j ? 'No entry lies between these positions, so this subtree contributes nothing.' : 'Report the entries between these positions: ' + node.ys.slice(i, j).map((s) => s.id).join(', ') + '.'}`,
        true,
      )
    } else {
      frame(node, 4, 'Only part of this x interval is inside the query. Check both children.')
      if (node.left) visit(node.left)
      if (node.right) visit(node.right)
    }
  }
  frame(
    root,
    0,
    'Start at the x-tree root. The query rectangle stays fixed as the search visits each subtree.',
  )
  visit(root)
  frame(root, 5, 'The reported sites lie inside the rectangle. Each comes from exactly one selected catalog.', true)
  return frames
}
