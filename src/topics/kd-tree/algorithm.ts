export type Site = { id: string; x: number; y: number }
export type Rect = { left: number; right: number; bottom: number; top: number }
export type Axis = 'x' | 'y'
export type KdNode = {
  id: string
  cell: Rect
  site?: Site
  axis?: Axis
  split?: number
  children?: [KdNode, KdNode]
}
export type Action = 'start' | 'visit' | 'prune' | 'accept' | 'report' | 'miss' | 'descend' | 'done'
export type Frame = {
  line: number
  message: string
  node: KdNode | null
  action: Action
  visited: string[]
  reported: string[]
}

export function containsPoint(box: Rect, point: Site) {
  return box.left <= point.x && point.x <= box.right && box.bottom <= point.y && point.y <= box.top
}

export function containsCell(box: Rect, cell: Rect) {
  return (
    box.left <= cell.left &&
    cell.right <= box.right &&
    box.bottom <= cell.bottom &&
    cell.top <= box.top
  )
}

function separatingBound(cell: Rect, query: Rect) {
  if (cell.right < query.left) return `its largest x, ${cell.right}, is below the query minimum ${query.left}`
  if (cell.left > query.right) return `its smallest x, ${cell.left}, exceeds the query maximum ${query.right}`
  if (cell.top < query.bottom) return `its largest y, ${cell.top}, is below the query minimum ${query.bottom}`
  if (cell.bottom > query.top) return `its smallest y, ${cell.bottom}, exceeds the query maximum ${query.top}`
  return ''
}

export function disjoint(a: Rect, b: Rect) {
  return Boolean(separatingBound(a, b))
}

// The supplied root cell encloses all sites. Leaves hold each site exactly once.
export function buildTree(sites: Site[], cell: Rect, depth = 0, id = 'R'): KdNode | null {
  if (sites.length === 0) return null
  if (sites.length === 1) return { id, cell, site: sites[0] }
  const axis = depth % 2 === 0 ? 'x' : 'y'
  const sorted = [...sites].sort((a, b) => a[axis] - b[axis] || a.id.localeCompare(b.id))
  const mid = Math.floor(sorted.length / 2)
  const split = (sorted[mid - 1][axis] + sorted[mid][axis]) / 2
  const lower = axis === 'x' ? { ...cell, right: split } : { ...cell, top: split }
  const upper = axis === 'x' ? { ...cell, left: split } : { ...cell, bottom: split }
  return {
    id,
    cell,
    axis,
    split,
    children: [
      buildTree(sorted.slice(0, mid), lower, depth + 1, id + '0')!,
      buildTree(sorted.slice(mid), upper, depth + 1, id + '1')!,
    ],
  }
}

export function rangeQuery(root: KdNode | null, box: Rect): Frame[] {
  const steps: Frame[] = []
  const visited: string[] = []
  const reported: string[] = []
  function record(node: KdNode | null, action: Action, line: number, message: string) {
    steps.push({ node, action, line, message, visited: [...visited], reported: [...reported] })
  }
  function reportSubtree(node: KdNode) {
    if (node.site) reported.push(node.site.id)
    else node.children?.forEach(reportSubtree)
  }
  function visit(node: KdNode) {
    visited.push(node.id)
    const name = node.site ? 'the cell of ' + node.site.id : 'cell ' + node.id
    record(node, 'visit', 0, 'Compare ' + name + ' with the closed query rectangle.')
    const gap = separatingBound(node.cell, box)
    if (gap) {
      record(node, 'prune', 1, `Skip ${name} because ${gap}. Every site in this cell misses the rectangle.`)
      return
    }
    if (containsCell(box, node.cell)) {
      const before = reported.length
      reportSubtree(node)
      record(
        node,
        'accept',
        2,
        'The rectangle covers ' + name + '. Report ' + reported.slice(before).join(', ') + ' without testing any smaller cells.',
      )
      return
    }
    if (node.site) {
      const inside = containsPoint(box, node.site)
      if (inside) reported.push(node.site.id)
      record(
        node,
        inside ? 'report' : 'miss',
        3,
        `${node.site.id} (${node.site.x}, ${node.site.y})` +
          (inside
            ? ' is inside or on the boundary. Report it.'
            : ' lies outside. Return without reporting it.'),
      )
      return
    }
    record(node, 'descend', 4, `The rectangle covers only part of ${name}. The split at ${node.axis} = ${node.split} makes two child cells. Search each in turn.`)
    node.children!.forEach(visit)
  }
  record(null, 'start', 0, `Find the sites with ${box.left} ≤ x ≤ ${box.right} and ${box.bottom} ≤ y ≤ ${box.top}. Start at the root, which covers the whole map.`)
  if (root) visit(root)
  record(null, 'done', 5, `Tested ${visited.length} cells. ${reported.length ? 'Sites inside or on the rectangle: ' + reported.join(', ') + '.' : 'The rectangle contains no sites.'}`)
  return steps
}
