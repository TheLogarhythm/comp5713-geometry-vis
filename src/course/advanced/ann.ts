import type { Frame, Mark } from '../types'
import { f, label, line, norm, point, text, namedSites, type Case, type Point } from './draw.ts'
import { boxDistance, compressedTree, sites, type Node } from './tree.ts'

const project = (p: Point): Point => ({ x: 60 + 2.1 * p.x, y: 29 + 2.1 * p.y })
const area = (n: Node, tone: Mark['tone']): Mark => ({
  kind: 'rect',
  ...project(n.box),
  w: n.box.side * 2.1,
  h: n.box.side * 2.1,
  tone,
})
export function traceTree(level: Case): Frame[] {
  const points = sites(level),
    root = compressedTree(points)
  const queue = [root],
    drawn: Node[] = [],
    frames: Frame[] = []
  function record(n: Node, codeLine: number, message: string) {
    frames.push({
      line: codeLine,
      message,
      key: n.skipped > 0 || n.children.length > 1,
      marks: [
        ...drawn.map((c) => area(c, 'muted')),
        area(n, 'accent'),
        ...namedSites(points.map(project), (i) => (n.indices.includes(i) ? 'active' : 'muted')),
        text(365, 80, 'Compressed quadtree'),
        text(365, 115, 'Quadrant depth   ' + n.depth),
        text(365, 143, 'Sites in cell   ' + n.indices.length),
      ],
      values: [
        ['Retained cells', String(drawn.length)],
        ['Bypassed unary levels', String(n.skipped)],
      ],
    })
  }
  while (queue.length) {
    const n = queue.shift()!
    drawn.push(n)
    if (!n.children.length)
      record(n, 0, 'This cell contains only ' + label(n.indices[0]) + '. Keep it as a leaf.')
    else {
      record(
        n,
        1,
        'Bisect both coordinates. Retain the ' + n.children.length + ' occupied quadrants.',
      )
      if (n.skipped)
        record(
          n,
          2,
          'Every site followed the same quadrant for ' +
            n.skipped +
            ' levels. Bypass those unary cells.',
        )
      queue.push(...n.children)
    }
  }
  return frames
}

export function approximate(points: Point[], q: Point, epsilon: number) {
  const queue: Node[] = [compressedTree(points)]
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
  return { best, distance, history }
}

export function traceANN(level: Case, epsilon = 0.4): Frame[] {
  const points = sites(level),
    q = level === 'simple' ? { x: 80, y: 68 } : { x: 42, y: 42 }
  const { history } = approximate(points, q, epsilon)
  const frames: Frame[] = []
  for (const h of history) {
    const name = label(h.best),
      i = h.node.indices[0]
    const show = (pending: Node[], index: number, distance: number, lower: number): Mark[] => {
      const measured = Number.isFinite(distance)
      return [
        ...pending.map((n) => area(n, 'muted')),
        area(h.node, 'accent'),
        ...(measured ? [line(project(q), project(points[index]), 'active', true)] : []),
        ...namedSites(points.map(project), (i) => (measured && i === index ? 'active' : 'ink')),
        point(project(q), 'q', 'accent'),
        text(362, 73, 'Best site   ' + (measured ? label(index) : '—')),
        text(362, 108, 'D   ' + f(distance)),
        text(362, 140, 'R   ' + f(lower)),
        text(362, 173, '1 + ε   ' + f(1 + epsilon)),
      ]
    }
    const marks = show(h.pending, h.best, h.distance, h.frontier)
    const values: [string, string][] = [
      ['Frontier cells', String(h.pending.length)],
      ['D ≤ (1 + ε)R', h.stop ? 'Yes' : 'No'],
    ]
    frames.push({
      line: 0,
      marks: show(h.previousQueue, h.previousBest, h.previousD, h.lower),
      values: [
        ['Queued before extraction', String(h.previousQueue.length)],
        ['Cell lower bound', f(h.lower)],
      ],
      message: 'Extract the closest pending cell. Its distance lower bound is ' + f(h.lower) + '.',
    })
    frames.push({
      line: 1,
      marks,
      values: [
        ['Representative', label(i)],
        ['Updated best', name],
      ],
      message:
        'Examine representative ' + label(i) + '. The best candidate so far is ' + name + '.',
    })
    frames.push({
      line: 2,
      marks,
      values,
      key: true,
      message: h.stop
        ? 'The remaining lower bound certifies ' + name + ' as a (1 + ε)-approximate answer.'
        : 'Some pending cell may improve the answer beyond the allowed tolerance.',
    })
  }
  return frames
}
