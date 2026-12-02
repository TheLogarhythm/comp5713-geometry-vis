import type { Frame, Mark } from '../types.ts'
import { box, point, type Difficulty } from './graphics.ts'
import { rangeSites, type Site } from './sites.ts'

type Node = { lo: number; hi: number; ys: Site[]; left?: Node; right?: Node }
function tree(sorted: Site[]): Node {
  const mid = Math.ceil(sorted.length / 2)
  const node: Node = {
    lo: sorted[0].p[0],
    hi: sorted[sorted.length - 1].p[0],
    ys: [...sorted].sort((a, b) => a.p[1] - b.p[1]),
  }
  if (sorted.length > 1) {
    node.left = tree(sorted.slice(0, mid))
    node.right = tree(sorted.slice(mid))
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
      line,
      message,
      key,
      values: [
        ['Node x interval', '[' + node.lo + ', ' + node.hi + ']'],
        ['Secondary order', node.ys.map((s) => s.id).join(' · ')],
        ['Reported sites', output.map((s) => s.id).join(' · ') || 'None'],
      ],
    })
  }
  function visit(node: Node) {
    if (node.hi < x0 || node.lo > x1) {
      frame(node, 1, 'The x interval misses this entire subtree.')
      return
    }
    if (x0 <= node.lo && node.hi <= x1) {
      frame(
        node,
        2,
        'This canonical subtree satisfies the first coordinate. Search its y-sorted catalog.',
        true,
      )
      const i = lowerBound(node.ys, y0),
        j = lowerBound(node.ys, y1, true)
      output.push(...node.ys.slice(i, j))
      frame(
        node,
        3,
        'Two binary searches isolate ' + (j - i) + ' sites in the closed y interval.',
        true,
      )
    } else {
      frame(node, 4, 'A vertical query boundary cuts this node. Descend to its two children.')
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
  frame(root, 5, 'Disjoint canonical subsets give each reported site exactly one owner.', true)
  return frames
}
