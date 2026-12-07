import type { Frame, Mark } from '../types'
import { label, line, norm, point, text, namedSites, type Case, type Point } from './draw.ts'
import {
  boxDistance,
  cellId,
  cellStructure,
  compressedTree,
  sites,
  type Box,
  type BuildStep,
  type Node,
} from './tree.ts'

const project = (p: Point): Point => ({ x: 60 + 2.1 * p.x, y: 29 + 2.1 * p.y })
const area = (box: Box, tone: Mark['tone'], dash = false): Mark => ({
  kind: 'rect',
  ...project(box),
  w: box.side * 2.1,
  h: box.side * 2.1,
  tone,
  dash,
})
export function traceTree(level: Case): Frame[] {
  const points = sites(level)
  const steps: BuildStep[] = []
  const root = compressedTree(points, undefined, (step) => steps.push(step))
  const shown = new Set<Node>()
  const directions = ['top left', 'top right', 'bottom left', 'bottom right']
  return steps.map(({ box, depth, indices, quadrants, parent, kept }, index) => {
    if (kept) shown.add(kept)
    const half = box.side / 2
    const focus = kept ?? parent
    const leaf = indices.length === 1
    return {
      line: leaf ? 0 : kept ? 1 : 2,
      key: !leaf || index === steps.length - 1,
      marks: [
        ...[...shown].map((cell) => area(cell.box, 'muted')),
        area(box, 'accent', !kept),
        ...(!leaf ? [
          line(project({ x: box.x + half, y: box.y }), project({ x: box.x + half, y: box.y + box.side }), 'accent', true),
          line(project({ x: box.x, y: box.y + half }), project({ x: box.x + box.side, y: box.y + half }), 'accent', true),
        ] : []),
        ...namedSites(points.map(project), (i) => indices.includes(i) ? 'active' : 'muted'),
      ],
      message: leaf
        ? 'Keep this cell as a leaf for ' + label(indices[0]) + '.'
        : kept
          ? 'Keep this square. Its ' + indices.length + ' sites occupy ' + quadrants.length + ' quadrants (' + quadrants.map((i) => directions[i]).join(', ') + ').'
          : 'All ' + indices.length + ' sites fall in the ' + directions[quadrants[0]] + ' quadrant. Skip the dashed square and continue in that smaller square.',
      values: [
        ['Subdivision depth', String(depth)],
        ['Retained cells so far', String(shown.size)],
      ],
      structure: {
        title: 'Compressed quadtree so far',
        nodes: cellStructure(root, shown),
        focus: focus ? [cellId(focus)] : [],
        caption: kept
          ? 'The highlighted node is the retained square being processed. Node labels list the sites or give their count.'
          : 'The dashed square adds no node. The next retained square links directly to its nearest retained ancestor.',
      },
    }
  })
}

export function approximate(points: Point[], q: Point, epsilon: number) {
  const root = compressedTree(points)
  const queue: Node[] = [root]
  const history: {
    node: Node
    lower: number
    best: number
    distance: number
    previousBest: number
    previousD: number
    previousQueue: Node[]
    frontier: number
    pending: Node[]
    stop: boolean
  }[] = []
  let best = 0,
    distance = Infinity
  while (queue.length) {
    queue.sort((a, b) => boxDistance(q, a.box) - boxDistance(q, b.box))
    const previousQueue = [...queue],
      previousBest = best,
      previousD = distance
    const node = queue.shift()!,
      lower = boxDistance(q, node.box)
    const i = node.indices[0],
      candidate = norm(q, points[i])
    if (candidate < distance) {
      best = i
      distance = candidate
    }
    queue.push(...node.children)
    const frontier = queue.reduce((v, n) => Math.min(v, boxDistance(q, n.box)), Infinity)
    const stop = distance <= (1 + epsilon) * frontier
    history.push({
      node,
      lower,
      best,
      distance,
      previousBest,
      previousD,
      previousQueue,
      frontier,
      pending: [...queue],
      stop,
    })
    if (stop) break
  }
  return { best, distance, history, root }
}

export function traceANN(level: Case, epsilon = 0.4): Frame[] {
  const points = sites(level),
    q = level === 'simple' ? { x: 80, y: 68 } : { x: 42, y: 42 }
  const { history, root } = approximate(points, q, epsilon)
  const frames: Frame[] = []
  const nodes = cellStructure(root)
  for (const h of history) {
    const name = label(h.best),
      i = h.node.indices[0]
    const candidate = norm(q, points[i])
    const limit = (1 + epsilon) * h.frontier
    let decimals = 2
    const display = (value: number) => Number.isFinite(value)
      ? String(Number(value.toFixed(decimals)))
      : '∞'
    // Keep the stop inequality and changes of best candidate visible after rounding.
    while (
      (Number.isFinite(limit) && (Number(display(h.distance)) <= Number(display(limit))) !== h.stop) ||
      (candidate < h.previousD && Number.isFinite(h.previousD) && display(candidate) === display(h.previousD))
    ) decimals++
    const show = (pending: Node[], index: number, distance: number, lower: number, showLimit = false): Mark[] => {
      const measured = Number.isFinite(distance)
      return [
        ...pending.map((n) => area(n.box, 'muted')),
        area(h.node.box, 'accent'),
        ...(measured ? [line(project(q), project(points[index]), 'active', true)] : []),
        ...namedSites(points.map(project), (i) => (measured && i === index ? 'active' : 'ink')),
        point(project(q), 'q', 'accent'),
        text(362, 73, 'Best site   ' + (measured ? label(index) : '—')),
        text(362, 108, 'D   ' + (measured ? display(distance) : '∞ (no site measured)')),
        text(362, 140, 'R   ' + (pending.length ? display(lower) : '∞ (queue empty)')),
        text(362, 173, '1 + ε   ' + display(1 + epsilon)),
        ...(showLimit ? [text(362, 206, '(1 + ε)R   ' + display(limit))] : []),
      ]
    }
    const marks = show(h.pending, h.best, h.distance, h.frontier, true)
    const values: [string, string][] = [
      ['Frontier cells', String(h.pending.length)],
      ['D ≤ (1 + ε)R', h.stop ? 'Yes' : 'No'],
    ]
    const structure = (focus: Node[], caption: string): Frame['structure'] => ({
      title: 'Query in the compressed quadtree', nodes, focus: focus.map(cellId), caption,
    })
    frames.push({
      line: 0,
      structure: structure([h.node], 'Highlighted node is the next cell. Gray squares in the plot show the other queued cells.'),
      marks: show(h.previousQueue, h.previousBest, h.previousD, h.lower),
      values: [
        ['Queued before extraction', String(h.previousQueue.length)],
        ['Cell lower bound', display(h.lower)],
      ],
      message: 'Extract the closest pending cell. Its distance lower bound is ' + display(h.lower) + '.',
    })
    frames.push({
      line: 1,
      structure: structure([h.node, ...h.node.children], 'Highlights show the cell just examined and its children added to the queue.'),
      marks,
      values: [
        ['Representative', label(i)],
        ['Updated best', name],
      ],
      message:
        'Measure q to ' + label(i) + ' (' + display(candidate) + '). ' +
        (h.distance < h.previousD ? name + ' is the new closest measured site.' : name + ' is still the closest measured site.') +
        (h.node.children.length ? ' Queue its ' + h.node.children.length + ' children.' : ' This leaf has no children.'),
    })
    frames.push({
      line: 2,
      structure: structure(h.pending, h.pending.length
        ? 'Highlights show the remaining queue. Its closest square supplies R.'
        : 'No cells remain in the queue, so R is ∞.'),
      marks,
      values,
      key: true,
      message: h.pending.length
        ? 'Compare D = ' + display(h.distance) + ' with (1 + ε)R = ' + display(limit) + '. ' +
          (h.stop
            ? 'Return ' + name + ' within the requested factor of the nearest distance.'
            : 'The bound does not yet certify ' + name + '. Continue searching.')
        : 'The queue is empty, so (1 + ε)R = ∞. Return ' + name + ', the closest site.',
    })
  }
  return frames
}
