import type { Difficulty, Frame } from '../types.ts'
import { cross, line, point, name, type P } from './graphics.ts'
import { rangeSites } from './sites.ts'

type Chains = { upper: P[]; lower: P[] }
const edges = (points: P[], tone: 'active' | 'muted') =>
  points.slice(1).map((b, i) => line(points[i], b, tone))
export function divideHull(d: Difficulty): Frame[] {
  const sites = rangeSites(d).map((s) => s.p),
    ordered = [...sites].sort((a, b) => a[0] - b[0])
  const label = (p: P) => name(sites.indexOf(p)),
    frames: Frame[] = []
  const nodes: NonNullable<Frame['structure']>['nodes'] = []
  const completed = new Set<string>()
  function describe(sorted: P[], id: string) {
    const m = Math.floor(sorted.length / 2)
    const children = m ? [id + 'L', id + 'R'] : []
    const description = sorted.length > 5 ? sorted.length + ' sites' : sorted.map(label).join(' ')
    nodes.push({ id, label: description, children })
    if (m) {
      describe(sorted.slice(0, m), children[0])
      describe(sorted.slice(m), children[1])
    }
  }
  function recursion(id: string, caption: string) {
    return {
      title: 'Hull recursion',
      nodes: nodes.map((node) => ({ ...node, label: node.label + (completed.has(node.id) ? ' ✓' : '') })),
      focus: [id],
      caption,
    }
  }
  function mergeChain(first: P[], second: P[], sign: number) {
    const chain: P[] = []
    for (const p of [...first, ...second]) {
      while (
        chain.length > 1 &&
        sign * cross(chain[chain.length - 2], chain[chain.length - 1], p) <= 0
      )
        chain.pop()
      chain.push(p)
    }
    return chain
  }
  function build(sorted: P[], id: string): Chains {
    if (sorted.length === 1) {
      completed.add(id)
      return { upper: sorted, lower: sorted }
    }
    const m = Math.floor(sorted.length / 2),
      split = (sorted[m - 1][0] + sorted[m][0]) / 2
    const a = build(sorted.slice(0, m), id + 'L'),
      b = build(sorted.slice(m), id + 'R')
    const upper = mergeChain(a.upper, b.upper, 1),
      lower = mergeChain(a.lower, b.lower, -1)
    const joins = [upper, lower].map((chain) => {
      const j = chain.findIndex((p) => p[0] > split)
      return [chain[j - 1], chain[j]] as [P, P]
    })
    frames.push({
      line: 2,
      key: false,
      message:
        'Both child hulls are ready. The dashed line separates their sites in x order.',
      structure: recursion(id, 'The highlighted node is the next merge. A check marks a finished hull.'),
      marks: [
        line([split, 25], [split, 315], 'accent', true),
        ...edges(a.upper, 'active'),
        ...edges(a.lower, 'active'),
        ...edges(b.upper, 'active'),
        ...edges(b.lower, 'active'),
        ...sites.map((p) => point(p, label(p), sorted.includes(p) ? 'ink' : 'muted')),
      ],
      values: [
        ['Sites in merge', String(sorted.length)],
        ['Left / right size', m + ' / ' + (sorted.length - m)],
      ],
    })
    completed.add(id)
    frames.push({
      line: 3,
      key: true,
      message:
        'The turn tests removed inward bends. The highlighted bridges join the surviving chains across the split.',
      structure: recursion(id, 'The highlighted node now has both chains and can pass them to its parent.'),
      marks: [
        ...edges(upper, 'active'),
        ...edges(lower, 'active'),
        ...joins.map(([u, v]) => line(u, v, 'accent')),
        ...sites.map((p) => point(p, label(p), sorted.includes(p) ? 'ink' : 'muted')),
      ],
      values: [
        ['Upper tangent', joins[0].map(label).join(' – ')],
        ['Lower tangent', joins[1].map(label).join(' – ')],
        ['Sites merged', String(sorted.length)],
      ],
    })
    return { upper, lower }
  }
  describe(ordered, 'root')
  build(ordered, 'root')
  return frames
}
