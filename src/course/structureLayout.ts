import type { FrameStructure } from './types'

type Node = FrameStructure['nodes'][number]
type Position = { x: number; y: number }
const gap = 14
const margin = 12
export const boxHeight = 28
const rowHeight = 60

export function layoutStructure(nodes: Node[], direction?: FrameStructure['direction']) {
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const parents = new Map(nodes.map((node) => [node.id, [] as string[]]))
  const widths = new Map(nodes.map((node) => [node.id, Math.max(40, node.label.length * 7.9 + 20)]))
  for (const node of nodes) {
    for (const child of node.children) parents.get(child)!.push(node.id)
  }
  const roots = nodes.filter((node) => !parents.get(node.id)!.length)
  const positions = new Map<string, Position>()
  const routes = new Map<string, Map<string, Position[]>>()
  let width = 0
  let depth = 0
  function place(id: string, x: number, level: number) {
    positions.set(id, { x: x + margin, y: margin + boxHeight / 2 + level * rowHeight })
    depth = Math.max(depth, level)
  }

  if (direction === 'right') {
    for (const node of nodes) {
      if (width) width += gap
      const w = widths.get(node.id)!
      place(node.id, width + w / 2, 0)
      width += w
    }
  } else if (nodes.every((node) => parents.get(node.id)!.length <= 1)) {
    // A parent sits above its own children, including in unbalanced trees.
    const spans = new Map<string, number>()
    function measure(id: string): number {
      const children = byId.get(id)!.children
      const childSpan = children.reduce((sum, child) => sum + measure(child), 0)
        + Math.max(0, children.length - 1) * gap
      const span = Math.max(widths.get(id)!, childSpan)
      spans.set(id, span)
      return span
    }
    function branch(id: string, left: number, level: number) {
      const center = left + spans.get(id)! / 2
      place(id, center, level)
      const children = byId.get(id)!.children
      const childSpan = children.reduce((sum, child) => sum + spans.get(child)!, 0)
        + Math.max(0, children.length - 1) * gap
      let next = center - childSpan / 2
      for (const child of children) {
        branch(child, next, level + 1)
        next += spans.get(child)! + gap
      }
    }
    for (const root of roots) {
      if (width) width += gap
      const span = measure(root.id)
      branch(root.id, width, 0)
      width += span
    }
  } else {
    // Give a shared child one position, below every parent. A long edge gets
    // a small lane on each intermediate row so it cannot pass through a label.
    const levels = new Map(roots.map((root) => [root.id, 0]))
    const pending = new Map(nodes.map((node) => [node.id, parents.get(node.id)!.length]))
    const queue = [...roots]
    for (const node of queue) {
      for (const child of node.children) {
        levels.set(child, Math.max(levels.get(child) ?? 0, levels.get(node.id)! + 1))
        pending.set(child, pending.get(child)! - 1)
        if (pending.get(child) === 0) queue.push(byId.get(child)!)
      }
    }
    type Slot = { width: number; position: (left: number, level: number) => void }
    const rows: Slot[][] = []
    function slot(level: number, value: Slot) {
      const row = rows[level] ??= []
      row.push(value)
    }
    for (const node of queue) {
      const level = levels.get(node.id)!
      slot(level, { width: widths.get(node.id)!, position: (x) => place(node.id, x, level) })
      const via = new Map<string, Position[]>()
      routes.set(node.id, via)
      for (const child of node.children) {
        const bends: Position[] = []
        via.set(child, bends)
        for (let l = level + 1; l < levels.get(child)!; l++) {
          slot(l, { width: 3, position: (x, row) => {
            bends.push({ x: x + margin, y: margin + boxHeight / 2 + row * rowHeight })
          } })
        }
      }
    }
    const rowWidths = rows.map((row) => row.reduce((sum, item) => sum + item.width, 0) + (row.length - 1) * gap)
    width = Math.max(0, ...rowWidths)
    rows.forEach((row, level) => {
      let left = (width - rowWidths[level]) / 2
      for (const item of row) {
        item.position(left + item.width / 2, level)
        left += item.width + gap
      }
    })
  }

  const boxes = nodes.map((node) => ({ ...node, ...positions.get(node.id)!, width: widths.get(node.id)! }))
  const edges = boxes.flatMap((node) => node.children.map((child) => {
    const end = positions.get(child)!
    const bends = routes.get(node.id)?.get(child) ?? []
    const points = direction === 'right' ? [
      { x: node.x + node.width / 2, y: node.y },
      { x: end.x - widths.get(child)! / 2 - 2, y: end.y },
    ] : [
      { x: node.x, y: node.y + boxHeight / 2 },
      ...bends.flatMap((p) => [{ x: p.x, y: p.y - boxHeight / 2 }, { x: p.x, y: p.y + boxHeight / 2 }]),
      { x: end.x, y: end.y - boxHeight / 2 - 2 },
    ]
    return { from: node.id, to: child, points: points.map((p) => p.x + ',' + p.y).join(' ') }
  }))
  return { boxes, edges, width: width + 2 * margin, height: depth * rowHeight + boxHeight + 2 * margin }
}
