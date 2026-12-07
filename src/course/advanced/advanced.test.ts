import assert from 'node:assert/strict'
import test from 'node:test'
import { norm, type Case } from './draw.ts'
import { compressedTree, sites, type Node } from './tree.ts'
import { approximate, traceTree, traceANN } from './ann.ts'
import { spanner, decompose, tracePairs, traceSpanner } from './wspd.ts'
import { dijkstra, directedCost, mesh, steinerGraph, tracePath } from './paths.ts'
import { sampleBands, traceSpacing } from './spacing.ts'
import { reconstruct, samples, traceCrust } from './crust.ts'
import { train, distribute, optimalTree, traceSorting } from './sort.ts'
const cases: Case[] = ['simple', 'challenge']

test('quadtree leaves partition the input; every remaining internal node branches', () => {
  for (const level of cases) {
    const ps = sites(level),
      root = compressedTree(ps),
      leaves: number[] = []
    function check(n: Node): number {
      for (const i of n.indices) {
        const p = ps[i],
          b = n.box
        assert.ok(p.x >= b.x && p.x <= b.x + b.side && p.y >= b.y && p.y <= b.y + b.side)
      }
      if (n.children.length) assert.ok(n.children.length >= 2)
      else {
        assert.equal(n.indices.length, 1)
        leaves.push(n.indices[0])
      }
      return 1 + n.children.reduce((s, c) => s + check(c), 0)
    }
    assert.ok(check(root) <= 2 * ps.length - 1)
    assert.deepEqual(
      leaves.sort((a, b) => a - b),
      ps.map((_, i) => i),
    )
  }
})

test('the default quadtree encloses translated sites; incompatible supplied bounds fail early', () => {
  const points = [
    { x: -260, y: -200 },
    { x: -250, y: -200 },
    { x: -245, y: -220 },
  ]
  const root = compressedTree(points)
  assert.ok(root.children.length >= 2)
  const justOver128 = 128 + 128 * Number.EPSILON
  const nearPower = compressedTree([{ x: 0, y: 0 }, { x: justOver128, y: 128 }])
  assert.ok(nearPower.box.side >= justOver128)
  const q = { x: -254, y: -201 }
  assert.equal(approximate(points, q, 0).distance, Math.min(...points.map((p) => norm(p, q))))
  assert.throws(() => compressedTree(points, { x: 0, y: 0, side: 128 }), /enclosing every site/)
})

test('ANN bounds every answer, including exact queries and a challenge with an actual accuracy tradeoff', () => {
  for (const level of cases) {
    const ps = sites(level)
    for (const q of [
      ...ps,
      ...Array.from({ length: 64 }, (_, i) => ({ x: (i * 37) % 128, y: (i * 71) % 128 })),
    ])
      for (const eps of [0, 0.05, 0.4, 0.8]) {
        const result = approximate(ps, q, eps)
        assert.ok(result.distance <= (1 + eps) * Math.min(...ps.map((p) => norm(p, q))) + 1e-10)
      }
  }
  const ps = sites('challenge'),
    query = { x: 42, y: 42 }
  assert.ok(approximate(ps, query, 0.05).distance < approximate(ps, query, 0.8).distance)
})

test('printed ANN distances support the displayed stopping decision', () => {
  for (let percent = 10; percent <= 100; percent += 5) {
    const frames = traceANN('challenge', percent / 100).filter((frame) => frame.line === 2)
    assert.ok(frames.length > 0)
    for (const frame of frames) {
      const displayed = (prefix: string) => {
        const label = frame.marks.find((mark) => mark.label?.startsWith(prefix))!.label!
        const value = label.slice(prefix.length).trim()
        return value === '∞' ? Infinity : Number(value)
      }
      const withinBound = displayed('D   ') <= displayed('(1 + ε)R   ')
      assert.equal(Object.fromEntries(frame.values!)['D ≤ (1 + ε)R'], withinBound ? 'Yes' : 'No')
    }
  }
})

test('WSPD covers every unordered pair exactly once and actually separates its clusters', () => {
  for (const level of cases)
    for (const c of [1, 2, 5]) {
      const ps = sites(level),
        pairs = decompose(ps, c).accepted,
        seen = new Set<string>()
      for (const [a, b] of pairs) {
        const diameter = (n: Node) =>
          Math.max(...n.indices.flatMap((i) => n.indices.map((j) => norm(ps[i], ps[j]))))
        const min = c * Math.max(diameter(a), diameter(b))
        for (const i of a.indices)
          for (const j of b.indices) {
            assert.notEqual(i, j)
            assert.ok(norm(ps[i], ps[j]) + 1e-10 >= min)
            const key = Math.min(i, j) + '-' + Math.max(i, j)
            assert.ok(!seen.has(key))
            seen.add(key)
          }
      }
      assert.equal(seen.size, (ps.length * (ps.length - 1)) / 2)
    }
})

test('representative spanners are sparse on the teaching presets and satisfy stretch', () => {
  for (const level of cases)
    for (const e of [0.2, 0.65, 1]) {
      const ps = sites(level),
        r = spanner(ps, e)
      assert.ok(r.stretch >= 1 - 1e-10 && r.stretch <= 1 + e + 1e-10)
      if (e === 0.65) assert.ok(r.edges.length < (ps.length * (ps.length - 1)) / 2)
      const cost = r.path.slice(1).reduce((d, b, i) => d + norm(ps[r.path[i]], ps[b]), 0)
      assert.ok(Math.abs(cost / norm(ps[r.path[0]], ps[r.path.at(-1)!]) - r.stretch) < 1e-8)
    }
})

test('Steiner graph respects directed gauges, shared-edge minima, and nested refinement', () => {
  for (const level of cases) {
    const m = mesh(level),
      g = steinerGraph(m, 1)
    for (const face of m.faces)
      for (const i of face.vertices)
        for (const j of face.vertices) {
          if (i === j) continue
          const incident = m.faces.filter((f) => f.vertices.includes(i) && f.vertices.includes(j))
          const best = Math.min(
            ...incident.map((f) => directedCost(f, m.vertices[i], m.vertices[j])),
          )
          assert.equal(g.adj[i].get(j), best)
          assert.ok(best + 1e-9 >= norm(m.vertices[i], m.vertices[j]))
        }
    const a = dijkstra(g, m.start, m.end),
      b = dijkstra(g, m.end, m.start)
    assert.ok(Number.isFinite(a.cost))
    assert.ok(Math.abs(a.cost - b.cost) > 1e-4)
    const fine = dijkstra(steinerGraph(m, 3), m.start, m.end)
    assert.ok(fine.cost <= a.cost + 1e-8)
    assert.equal(a.route[0], m.start)
    assert.equal(a.route.at(-1), m.end)
    const cost = a.route.slice(1).reduce((sum, v, i) => sum + g.adj[a.route[i]].get(v)!, 0)
    assert.ok(Math.abs(cost - a.cost) < 1e-8)
  }
})

test('elliptic band pieces obey the local spacing and retain every boundary crossing', () => {
  for (const rho of [2, 6]) {
    const a = sampleBands(rho, 8, 0.65),
      b = sampleBands(rho, 8, 0.3)
    assert.ok(a.segments.length >= 3)
    assert.deepEqual(
      a.segments.map((s) => s.zone),
      [...a.segments].reverse().map((s) => s.zone),
    )
    for (let i = 0; i < a.segments.length; i++) {
      const s = a.segments[i]
      assert.ok(s.pitch <= s.delta + 1e-12)
      assert.ok(b.segments[i].count >= s.count)
      if (i) assert.ok(norm(s.from, a.segments[i - 1].to) < 1e-9)
    }
  }
})

test('NN-Crust reconstructs dense loops and exhibits a cross-gap error under sparse sampling', () => {
  const key = (a: number, b: number) => Math.min(a, b) + '-' + Math.max(a, b)
  for (const level of cases) {
    const s = samples(level, 24),
      out = reconstruct(s.points),
      expected = s.trueEdges.map(([a, b]) => key(a, b)).sort()
    assert.deepEqual(out.edges.map(([a, b]) => key(a, b)).sort(), expected)
  }
  const s = samples('challenge', 8),
    out = reconstruct(s.points)
  assert.ok(out.edges.some(([a, b]) => a < 8 !== b < 8))
})

test('learned interval trees handle ties at breakpoints and return a sorted permutation', () => {
  for (const n of [4, 8]) {
    const model = train(n)
    for (let k = 0; k < 15; k++) {
      const input = Array.from({ length: n }, (_, i) =>
        k % 3 === 0 ? model.thresholds[i] : (i * 41 + k * 7) % 99,
      )
      const { sorted, buckets } = distribute(input, model.thresholds, model.trees)
      assert.deepEqual(
        sorted,
        [...input].sort((a, b) => a - b),
      )
      for (let j = 0; j < buckets.length; j++)
        for (const x of buckets[j]) {
          assert.ok(j === 0 || x >= model.thresholds[j - 1])
          assert.ok(j === n || x < model.thresholds[j])
        }
    }
  }
  const tree = optimalTree([50, 1, 1, 1])
  assert.ok('split' in tree && tree.split === 1)
})

test('all eight examples generate bounded, labeled scene traces at both difficulties', () => {
  for (const level of cases)
    for (const [run, lines] of [
      [traceTree, 3],
      [traceANN, 3],
      [tracePairs, 3],
      [traceSpanner, 3],
      [tracePath, 4],
      [traceSpacing, 3],
      [traceCrust, 4],
      [traceSorting, 5],
    ] as const) {
      const frames = run(level)
      assert.ok(frames.length >= 2)
      assert.ok(frames.some((frame) => frame.key))
      for (const frame of frames) {
        assert.ok(frame.line >= 0 && frame.line < lines && frame.message && frame.marks.length)
        for (const mark of frame.marks)
          for (const v of [mark.x, mark.y, mark.x2, mark.y2, mark.r, mark.w, mark.h]) {
            if (v !== undefined) assert.ok(Number.isFinite(v))
          }
      }
    }
})
