import type { Frame, Mark } from '../types'
import { f, point, text, type Case } from './draw.ts'

type Decision = { bucket: number } | { split: number; left: Decision; right: Decision }
const bucketOf = (x: number, thresholds: number[]) => thresholds.filter((t) => x >= t).length

function generator(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}
function drawInstance(n: number, random: () => number): number[] {
  return Array.from({ length: n }, (_, i) => {
    const mode = random() < 0.21 ? 1 : 0
    const center = ((i * 37 + 15 + mode * 43) % 92) + 4
    // Truncate the support before sampling. Clamping a draw would create atoms at 0 and 100.
    const halfWidth = n <= 4 ? 8 : 16
    const lo = Math.max(0, center - halfWidth)
    const hi = Math.min(100, center + halfWidth)
    return lo + random() * (hi - lo)
  })
}

// Minimum weighted external path length among binary trees with these leaves in order.
export function optimalTree(weights: number[]): Decision {
  const n = weights.length,
    sums = [0]
  for (const w of weights) sums.push(sums[sums.length - 1] + w)
  const cost = Array.from({ length: n }, () => Array<number>(n).fill(0))
  const split = cost.map((row) => [...row])
  for (let len = 2; len <= n; len++)
    for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1
      cost[i][j] = Infinity
      for (let k = i + 1; k <= j; k++) {
        const candidate = cost[i][k - 1] + cost[k][j] + sums[j + 1] - sums[i]
        if (candidate < cost[i][j]) {
          cost[i][j] = candidate
          split[i][j] = k
        }
      }
    }
  function make(i: number, j: number): Decision {
    if (i === j) return { bucket: i }
    const k = split[i][j]
    return { split: k, left: make(i, k - 1), right: make(k, j) }
  }
  return make(0, n - 1)
}

export function train(n: number) {
  const random = generator(571320 + n),
    rounds = Math.ceil(Math.log(n))
  const pooled = Array.from({ length: rounds }, () => drawInstance(n, random))
    .flat()
    .sort((a, b) => a - b)
  const thresholds = Array.from({ length: n }, (_, i) => pooled[(i + 1) * rounds - 1])
  const weights = Array.from({ length: n }, () => Array(n + 1).fill(1) as number[])
  for (let j = 0; j < n; j++) {
    const row = drawInstance(n, random)
    row.forEach((x, i) => weights[i][bucketOf(x, thresholds)]++)
  }
  return { thresholds, weights, trees: weights.map(optimalTree), pooled }
}
export function distribute(input: number[], thresholds: number[], trees: Decision[]) {
  const buckets: number[][] = Array.from({ length: thresholds.length + 1 }, () => [])
  const decisions: { i: number; split: number; right: boolean }[][] = []
  input.forEach((x, i) => {
    let tree = trees[i]
    const trace: { i: number; split: number; right: boolean }[] = []
    while ('split' in tree) {
      const right = x >= thresholds[tree.split - 1]
      trace.push({ i, split: tree.split, right })
      tree = right ? tree.right : tree.left
    }
    buckets[tree.bucket].push(x)
    decisions.push(trace)
  })
  const sorted = buckets.map((b) => [...b].sort((a, b) => a - b)).flat()
  return { buckets, decisions, sorted }
}

export function traceSorting(level: Case, instance = 1): Frame[] {
  const n = level === 'simple' ? 4 : 8
  const { thresholds, weights, trees, pooled } = train(n)
  const input = drawInstance(n, generator(97 + instance * 104729))
  const result = distribute(input, thresholds, trees),
    frames: Frame[] = []
  const col = 520 / (n + 1),
    left = 40
  const bucketLabel = (i: number) => 'B' + i
  const grid: Mark[] = Array.from({ length: n + 1 }, (_, i) => ({
    kind: 'rect',
    x: left + i * col,
    y: 86,
    w: col - 2,
    h: 160,
    tone: 'soft',
  }))
  const headings = Array.from({ length: n + 1 }, (_, i) =>
    text(left + i * col + 5, 75, bucketLabel(i)),
  )
  const limits = thresholds.map((x, i) =>
    text(left + (i + 1) * col - 8, 269, f(Math.round(x * 10) / 10), 'muted'),
  )
  const base = [...grid, ...headings, ...limits]
  frames.push({
    line: 0,
    key: true,
    marks: [
      ...base,
      ...pooled.map((x, i) =>
        point({ x: left + (520 * x) / 100, y: 34 - (i % 2) * 5 }, '', 'accent'),
      ),
    ],
    message:
      'Pool ' +
      pooled.length +
      ' training values, sort them, and take every ' +
      Math.ceil(Math.log(n)) +
      'th value as an interval boundary.',
    values: [
      ['Buckets', String(n + 1)],
      ['Training batch 1', Math.ceil(Math.log(n)) + ' instances'],
    ],
  })
  const placed: Mark[] = [],
    counts = Array<number>(n + 1).fill(0)
  weights.forEach((_, i) => {
    const bars: Mark[] = weights[i].map((w, j) => ({
      kind: 'rect',
      x: left + j * col + 7,
      y: 231 - 16 * w,
      w: col - 17,
      h: 16 * w,
      tone: 'active',
    }))
    frames.push({
      line: 1,
      key: i === 0,
      marks: [...base, ...bars, text(42, 36, 'Smoothed training counts for input ' + (i + 1))],
      message:
        'The second batch trains a different search tree for each input coordinate. Each bucket starts with one unit of weight.',
      values: [
        ['Input position', String(i + 1)],
        ['Weights', weights[i].join(' · ')],
      ],
    })
  })
  input.forEach((x, i) => {
    for (const visit of result.decisions[i]) {
      const boundary = thresholds[visit.split - 1],
        axis = left + visit.split * col
      frames.push({
        line: 2,
        marks: [
          ...base,
          ...placed,
          { kind: 'line', x: axis, y: 80, x2: axis, y2: 247, tone: 'accent' },
          text(40, 36, 'Input ' + (i + 1) + '   ' + f(x), 'accent'),
        ],
        message:
          f(x) +
          (visit.right ? ' ≥ ' : ' < ') +
          f(boundary) +
          '. Follow the ' +
          (visit.right ? 'right' : 'left') +
          ' child in this coordinate’s learned tree.',
        values: [
          ['Input position', String(i + 1)],
          ['Compared with', f(boundary)],
        ],
      })
    }
    const bucket = bucketOf(x, thresholds),
      row = counts[bucket]++
    placed.push(text(left + bucket * col + 5, 111 + 18 * row, f(Math.round(x * 10) / 10), 'active'))
    frames.push({
      line: 3,
      key: true,
      marks: [...base, ...placed],
      message:
        'Place ' +
        f(x) +
        ' into ' +
        bucketLabel(bucket) +
        '. Values within each bucket still follow arrival order.',
      values: [
        ['Bucket comparisons', String(result.decisions[i].length)],
        ['Bucket occupancy', String(row + 1)],
      ],
    })
  })
  const final: Mark[] = result.buckets.flatMap((b, j) =>
    [...b]
      .sort((a, b) => a - b)
      .map((v, k) => text(left + j * col + 5, 111 + 18 * k, f(Math.round(v * 10) / 10), 'active')),
  )
  frames.push({
    line: 4,
    key: true,
    marks: [...base, ...final, text(40, 37, 'Read sorted buckets from left to right')],
    message: 'Sort each occupied interval internally and concatenate in interval order.',
    values: [
      ['Sorted output', result.sorted.map((x) => f(Math.round(x * 10) / 10)).join('  ·  ')],
      ['Search comparisons', String(result.decisions.flat().length)],
    ],
  })
  return frames
}
