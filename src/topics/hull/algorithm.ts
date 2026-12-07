export type Site = { id: string; x: number; y: number }
export type Pass = 'Upper' | 'Lower' | 'Complete'

export interface HullStep {
  line: number
  message: string
  pass: Pass
  upper: Site[]
  lower: Site[]
  triple: Site[]
  candidate?: Site
  turn?: number
  hull?: Site[]
}

export function orient(a: Site, b: Site, c: Site): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
}

export function monotoneHull(
  input: Site[],
  keepBoundary = false,
  observe?: (step: HullStep) => void,
): Site[] {
  const ordered = [...input].sort((a, b) => a.x - b.x || a.y - b.y)
  const points = ordered.filter(
    (p, i) => i === 0 || p.x !== ordered[i - 1].x || p.y !== ordered[i - 1].y,
  )
  const upper: Site[] = []
  const lower: Site[] = []
  let pass: Pass = 'Upper'

  function record(line: number, message: string, details: Partial<HullStep> = {}) {
    if (observe)
      observe({ line, message, pass, upper: [...upper], lower: [...lower], triple: [], ...details })
  }

  record(0, `Sort the ${points.length} distinct locations from left to right, breaking ties by y. The upper scan will read them in this order.`)
  if (points.length <= 1) {
    pass = 'Complete'
    record(
      1,
      points.length ? 'A single point is its own hull.' : 'The empty set has an empty hull.',
      { hull: points },
    )
    return points
  }

  for (const side of ['Upper', 'Lower'] as const) {
    pass = side
    const chain = side === 'Upper' ? upper : lower
    const sequence = side === 'Upper' ? points : [...points].reverse()
    record(
      2,
      `Build the ${side.toLowerCase()} chain from ${side === 'Upper' ? 'left to right' : 'right to left'}.`,
    )
    for (const p of sequence) {
      record(3, `Consider ${p.id} for the ${side.toLowerCase()} chain.`, { candidate: p })
      while (chain.length >= 2) {
        const a = chain[chain.length - 2]
        const b = chain[chain.length - 1]
        const turn = orient(a, b, p)
        const triple = [a, b, p]
        const remove = keepBoundary ? turn > 0 : turn >= 0
        const decision = turn > 0
          ? 'a left turn. Remove the middle site'
          : turn < 0
            ? 'a right turn. Keep the middle site'
            : keepBoundary
              ? 'a straight line. The boundary option keeps'
              : 'a straight line. Only the endpoints are needed, so remove'
        record(4, `${a.id} → ${b.id} → ${p.id} gives ${decision} ${b.id}.`, {
          candidate: p,
          triple,
          turn,
        })
        if (!remove) break
        chain.pop()
        record(5, `Pop ${b.id}. ${chain.length >= 2 ? 'Test the new last two sites with ' + p.id + ' next.' : 'Only one site remains, so ' + p.id + ' can join it.'}`, {
          candidate: p,
          triple,
          turn,
        })
      }
      chain.push(p)
      record(
        6,
        `Push ${p.id}. The ${side.toLowerCase()} chain now has ${chain.length} ${chain.length === 1 ? 'site' : 'sites'}.`,
        { candidate: p },
      )
    }
  }

  pass = 'Complete'
  const collinear = points.every((p) => orient(points[0], points[points.length - 1], p) === 0)
  if (collinear) {
    const hull = keepBoundary ? points : [points[0], points[points.length - 1]]
    record(
      7,
      keepBoundary
        ? 'All sites are collinear. Report each boundary site once in sorted order.'
        : 'All sites are collinear. Their two extremes define the hull segment.',
      { hull },
    )
    return hull
  }

  const hull = [...upper.slice(0, -1), ...lower.slice(0, -1)]
  record(8, `Follow the upper chain out and the lower chain back. Count their shared endpoints once. The ${hull.length} boundary sites, in order, are ${hull.map((p) => p.id).join(' → ')}.`, {
    hull,
  })
  return hull
}

export function hullTrace(points: Site[], keepBoundary: boolean): HullStep[] {
  const steps: HullStep[] = []
  monotoneHull(points, keepBoundary, (step) => steps.push(step))
  return steps
}
