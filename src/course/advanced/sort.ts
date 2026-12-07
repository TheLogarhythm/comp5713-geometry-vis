import type { Frame, Mark } from '../types'
import { point, text, type Case } from './draw.ts'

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
  const ranksPerBucket = pooled.length / n
  const boundaryRanks = thresholds.map((_, i) => (i + 1) * ranksPerBucket)
  const visibleValues = new Set([...input, ...thresholds])
  // A shared precision keeps every distinct visible value in the correct order.
  let decimals = 2
  while (new Set([...visibleValues].map((value) => value.toFixed(decimals))).size < visibleValues.size) {
    decimals++
  }
  const display = (value: number) => value.toFixed(decimals)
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
    text(left + (i + 1) * col - 8, 269, display(x), 'muted'),
  )
  const base = [...grid, ...headings, ...limits]
  const decisionId = (i: number, d: Decision) => i + ('split' in d ? '/compare/' + d.split : '/bucket/' + d.bucket)
  function decisionNodes(i: number, d: Decision): { id: string; label: string; children: string[] }[] {
    if ('bucket' in d) return [{ id: decisionId(i, d), label: bucketLabel(d.bucket), children: [] }]
    return [
      { id: decisionId(i, d), label: 'x < ' + display(thresholds[d.split - 1]) + '?', children: [decisionId(i, d.left), decisionId(i, d.right)] },
      ...decisionNodes(i, d.left),
      ...decisionNodes(i, d.right),
    ]
  }
  const structures = trees.map((tree, i) => ({
    title: 'Learned decision tree for input ' + (i + 1),
    nodes: decisionNodes(i, tree),
  }))
  frames.push({
    line: 0,
    key: true,
    marks: [
      ...base,
      text(left, 20, 'Sorted training values by rank'),
      ...pooled.flatMap((_, i) => {
        const rank = i + 1
        const x = left + (rank / ranksPerBucket) * col
        const selected = rank % ranksPerBucket === 0
        return [
          point({ x, y: 51 }, '', selected ? 'accent' : 'ink'),
          ...(selected ? [text(x - 4, 40, String(rank), 'accent')] : []),
        ]
      }),
    ],
    message:
      'Sort the ' + pooled.length + ' pooled training values. Use the last value in each group of ' + ranksPerBucket + ' as a boundary. ' +
      'The bright dots show those ranks, and the bucket diagram below shows their values. A value equal to a boundary goes into the bucket on its right.',
    values: [
      ['Training batch 1', ranksPerBucket + ' instances'],
      ['Boundary ranks', boundaryRanks.join(' · ')],
      ['Boundaries (exact)', thresholds.map(String).join(' · ')],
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
      structure: {
        ...structures[i], focus: [decisionId(i, trees[i])],
        caption: 'Each bar is the number of training hits for that bucket plus one. The tree uses these weights to minimize weighted comparisons while keeping the buckets in order.',
      },
      message: 'Train input position ' + (i + 1) + ' using its bucket counts. The highlighted node shows the first comparison.',
      values: [
        ['Input position', String(i + 1)],
        ['Weights', weights[i].join(' · ')],
      ],
    })
  })
  input.forEach((x, i) => {
    let current = trees[i]
    for (const visit of result.decisions[i]) {
      const boundary = thresholds[visit.split - 1],
        axis = left + visit.split * col
      if (!('split' in current)) throw new Error('The comparison trace reached a leaf early.')
      const next = visit.right ? current.right : current.left
      frames.push({
        line: 2,
        structure: {
          ...structures[i], focus: [decisionId(i, current), decisionId(i, next)],
          caption: 'The highlighted comparison leads to the highlighted child. Take the left branch for yes and the right branch for no.',
        },
        marks: [
          ...base,
          ...placed,
          { kind: 'line', x: axis, y: 80, x2: axis, y2: 247, tone: 'accent' },
          text(40, 36, 'Input ' + (i + 1) + '   ' + display(x), 'accent'),
        ],
        message:
          display(x) +
          (visit.right ? ' ≥ ' : ' < ') +
          display(boundary) +
          '. Follow the ' +
          (visit.right ? 'right' : 'left') +
          ' branch. The bright line marks the boundary between the two groups of buckets.',
        values: [
          ['Input position', String(i + 1)],
          ['Compared with', display(boundary)],
        ],
      })
      current = next
    }
    if ('split' in current) throw new Error('The comparison trace ended before reaching a leaf.')
    const bucket = current.bucket,
      row = counts[bucket]++
    placed.push(text(left + bucket * col + 5, 111 + 18 * row, display(x), 'active'))
    frames.push({
      line: 3,
      key: true,
      structure: {
        ...structures[i], focus: [decisionId(i, current)],
        caption: 'The highlighted leaf names the bucket where this value is placed.',
      },
      marks: [...base, ...placed],
      message:
        'Place ' +
        display(x) +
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
      .map((v, k) => text(left + j * col + 5, 111 + 18 * k, display(v), 'active')),
  )
  frames.push({
    line: 4,
    key: true,
    marks: [...base, ...final, text(40, 37, 'Read sorted buckets from left to right')],
    message: 'Sort the values within each bucket, then read the columns left to right to recover the full sorted input.',
    values: [
      ['Sorted output', result.sorted.map((x) => display(x)).join('  ·  ')],
      ['Search comparisons', String(result.decisions.flat().length)],
    ],
  })
  return frames
}
