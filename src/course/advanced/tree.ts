import { type Point, type Case } from './draw.ts'
export type Box = { x: number; y: number; side: number }
export type Node = { box: Box; indices: number[]; children: Node[]; depth: number; skipped: number }

const easy = [
  [18, 24],
  [20, 27],
  [94, 21],
  [90, 92],
  [92, 94],
]
const hard = [
  [18, 18],
  [21, 19],
  [21, 22],
  [26, 21],
  [47, 65],
  [39, 69],
  [38, 72],
  [84, 31],
  [88, 29],
  [91, 33],
  [102, 94],
  [95, 97],
  [99, 100],
  [103, 98],
]

export function sites(level: Case): Point[] {
  return (level === 'simple' ? easy : hard).map(([x, y]) => ({ x, y }))
}

function enclosingSquare(points: Point[]): Box {
  let xmin = points[0].x,
    xmax = xmin,
    ymin = points[0].y,
    ymax = ymin
  for (const p of points) {
    xmin = Math.min(xmin, p.x)
    xmax = Math.max(xmax, p.x)
    ymin = Math.min(ymin, p.y)
    ymax = Math.max(ymax, p.y)
  }
  const span = Math.max(xmax - xmin, ymax - ymin)
  const dyadic = span === 0 ? 1 : 2 ** Math.ceil(Math.log2(span))
  const side = dyadic < span ? 2 * dyadic : dyadic
  // Align with the dyadic grid when possible; straddling a grid boundary is valid.
  const origin = (lo: number, hi: number) => {
    const aligned = Math.floor(lo / side) * side
    return Number.isFinite(aligned) && aligned + side >= hi ? aligned : lo
  }
  return { x: origin(xmin, xmax), y: origin(ymin, ymax), side }
}

export function compressedTree(points: Point[], initial?: Box): Node {
  if (
    !points.length ||
    points.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y)) ||
    new Set(points.map((p) => p.x + ',' + p.y)).size !== points.length
  )
    throw new Error('Use nonempty, distinct, finite sites.')
  const root = initial ?? enclosingSquare(points)
  const right = root.x + root.side,
    bottom = root.y + root.side
  if (
    !(root.side > 0) ||
    ![root.x, root.y, right, bottom].every(Number.isFinite) ||
    points.some((p) => p.x < root.x || p.x > right || p.y < root.y || p.y > bottom)
  )
    throw new RangeError('The root must be a finite square enclosing every site.')
  function build(indices: number[], box: Box, depth: number, skipped: number): Node {
    if (indices.length === 1) return { indices, box, children: [], depth, skipped }
    const half = box.side / 2
    if (half === 0) throw new RangeError('These sites cannot be separated at this precision.')
    const groups: number[][] = [[], [], [], []]
    for (const i of indices) {
      const quadrant = Number(points[i].x >= box.x + half) + 2 * Number(points[i].y >= box.y + half)
      groups[quadrant].push(i)
    }
    const parts = groups
      .map((v, i) => ({ v, x: box.x + (i % 2) * half, y: box.y + Math.floor(i / 2) * half }))
      .filter((p) => p.v.length)
    if (parts.length === 1) {
      const child = parts[0]
      return build(child.v, { x: child.x, y: child.y, side: half }, depth + 1, skipped + 1)
    }
    return {
      indices,
      box,
      depth,
      skipped,
      children: parts.map((c) => build(c.v, { x: c.x, y: c.y, side: half }, depth + 1, 0)),
    }
  }
  return build(
    points.map((_, i) => i),
    root,
    0,
    0,
  )
}

export function boxDistance(p: Point, b: Box): number {
  return Math.hypot(
    Math.max(0, b.x - p.x, p.x - b.x - b.side),
    Math.max(0, b.y - p.y, p.y - b.y - b.side),
  )
}
