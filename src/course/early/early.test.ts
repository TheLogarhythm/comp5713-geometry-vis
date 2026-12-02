import test from 'node:test'
import assert from 'node:assert/strict'
import { intersection, sweepFrames, sweepInput } from './sweep.ts'
import { buildMap, locate, mapFrames, backwardFrames } from './trapezoids.ts'
import { area, cross, type P } from './graphics.ts'
import { rangeTreeFrames } from './range-tree.ts'
import { rangeSites } from './sites.ts'
import { edgesFor, at } from './segments.ts'
import { hierarchyFrames } from './hierarchy.ts'
import { kdBuild } from './kd-build.ts'
import { zoneFrames } from './zone.ts'
import { dualFrames } from './duality.ts'
import { supportingEdges } from './hull-edges.ts'
import { divideHull } from './merge-hull.ts'
import { slabFrames } from './slabs.ts'

const difficulties = ['simple', 'challenge'] as const

test('the neighbor-event sweep reports the same crossings as exhaustive pair tests', () => {
  for (const d of difficulties) {
    const segs = sweepInput(d)
    const reference = segs
      .flatMap((s, i) => segs.slice(i + 1).map((t) => intersection(s, t)))
      .filter(Boolean) as P[]
    const frames = sweepFrames(d),
      result = frames.at(-1)!.marks.filter((m) => m.kind === 'point')
    assert.equal(result.length, reference.length)
    for (const [x, y] of reference)
      assert(result.some((p) => Math.hypot(p.x! - x, p.y! - y) < 1e-7))
    assert.equal(frames.length, 2 * segs.length + reference.length + 1)
    const eventHeights = frames.slice(0, -1).map((f) => f.marks.find((m) => m.dash)!.y!)
    assert.deepEqual(
      eventHeights,
      [...eventHeights].sort((a, b) => a - b),
    )
  }
})

test('canonical catalog queries match direct closed-box reporting', () => {
  for (const d of difficulties)
    for (const x0 of [48, 65, 118, 125, 180, 221, 279]) {
      const output = Object.fromEntries(rangeTreeFrames(d, x0).at(-1)!.values!)['Reported sites']
      const expected = rangeSites(d)
        .filter(({ p: [x, y] }) => x0 <= x && x <= x0 + 238 && 105 <= y && y <= 230)
        .map((p) => p.id)
      assert.deepEqual(output === 'None' ? [] : output.split(' · ').sort(), expected.sort())
    }
})

test('shared-leaf trapezoidal history partitions the domain for different insertion orders', () => {
  for (const d of difficulties) {
    const edges = edgesFor(d)
    const domain = (555 - 34) * (300 - 35)
    for (const order of [edges, [...edges].reverse(), [...edges.slice(1), edges[0]]]) {
      const { root, cells } = buildMap(order)
      const sum = cells.reduce(
        (a, c) =>
          a +
          ((c.hi - c.lo) *
            (at(c.bottom, c.lo) - at(c.top, c.lo) + at(c.bottom, c.hi) - at(c.top, c.hi))) /
            2,
        0,
      )
      assert(Math.abs(sum - domain) < 1e-6)
      for (const x of [39, 101, 173, 274, 353, 452, 539])
        for (const y of [43, 65, 101, 147, 187, 207, 241, 282]) {
          const result = locate(root, [x, y]).cell
          const crossing = edges
            .filter((e) => e.a[0] < x && x < e.b[0])
            .sort((a, b) => at(a, x) - at(b, x))
          const ceiling = crossing.filter((e) => at(e, x) < y).at(-1)?.id ?? 'roof'
          const floor = crossing.find((e) => at(e, x) > y)?.id ?? 'floor'
          assert.equal(result.top.id, ceiling)
          assert.equal(result.bottom.id, floor)
          assert(cells.includes(result))
          assert(result.lo <= x && x <= result.hi)
        }
    }
    for (const x of [65, 160, 233, 353, 478, 510]) {
      const result = backwardFrames(d, x).at(-1)!
      const probability = Object.fromEntries(result.values!)['Conditional probability']
      assert(Number(probability.split(' / ')[0]) <= 4)
    }
  }
})

test('Kirkpatrick links end at a triangle containing the query', () => {
  for (const d of difficulties)
    for (const x of [173, 212, 257, 310, 344, 397]) {
      const frames = hierarchyFrames(d, x),
        q: P = [x, 201]
      const chosen = frames.at(-1)!.marks.find((m) => m.kind === 'polygon')!.points as P[]
      assert(area(chosen) > 0)
      assert(chosen.every((a, i) => cross(a, chosen[(i + 1) % 3], q) >= -1e-7))
      for (const f of frames)
        for (const [label, value] of f.values ?? [])
          if (label === 'Max links here') assert(Number(value) <= 11)
    }
})

test('each case produces finite geometry, while challenge data produces longer traces', () => {
  for (const run of [
    supportingEdges,
    divideHull,
    sweepFrames,
    rangeTreeFrames,
    kdBuild,
    dualFrames,
    zoneFrames,
    slabFrames,
    mapFrames,
    backwardFrames,
    hierarchyFrames,
  ]) {
    const simple = run('simple'),
      challenge = run('challenge')
    assert(challenge.length >= simple.length, run.name)
    for (const f of [...simple, ...challenge]) {
      assert(f.message.length > 0)
      for (const mark of f.marks) {
        for (const value of [
          mark.x,
          mark.x2,
          mark.y,
          mark.y2,
          mark.w,
          mark.h,
          mark.r,
          ...(mark.points?.flat() ?? []),
        ]) {
          if (value !== undefined) assert(Number.isFinite(value), run.name)
        }
      }
    }
  }
})

test('the simple supporting-edge case contains D strictly inside triangle ABC', () => {
  const final = supportingEdges('simple').at(-1)!
  const sites = final.marks.filter((m) => m.kind === 'point').map((m): P => [m.x!, m.y!])
  const [a, b, c, d] = sites
  const thirds = [[a, b, d], [b, c, d], [c, a, d]].map(area)
  assert(thirds.every((triangleArea) => triangleArea > 0))
  assert.equal(thirds.reduce((sum, value) => sum + value, 0), area([a, b, c]))
  assert.equal(Object.fromEntries(final.values!)['Hull edges'], '3')
})

test('both bridges support every site in each recursive hull merge', () => {
  for (const difficulty of difficulties) {
    const frames = divideHull(difficulty)
    for (let i = 1; i < frames.length; i += 2) {
      const node = frames[i]
      const sites = node.marks.filter((m) => m.kind === 'point' && m.tone === 'ink')
      const [upper, lower] = node.marks.filter((m) => m.kind === 'line' && m.tone === 'accent')
      for (const [bridge, sign] of [[upper, 1], [lower, -1]] as const) {
        const left: P = [bridge.x!, bridge.y!], right: P = [bridge.x2!, bridge.y2!]
        assert(left[0] < right[0])
        for (const site of sites) assert(sign * cross(left, right, [site.x!, site.y!]) >= 0)
      }
    }
  }
})
