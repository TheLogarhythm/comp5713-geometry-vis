import { circleSide } from '../../topics/delaunay/edgeFlip.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  circumcircle,
  clipCloser,
  clippedCell,
  clippedNeighbors,
  distance,
  emptyTriangles,
  insideTriangle,
} from './planar.ts'
import type { P2 } from './planar.ts'
import { fortuneEvents, beachY, breakpoint } from './sweep.ts'
import { insertSites } from './legalize.ts'
import { minimumDisk } from './disk.ts'
import { exactBall, growCoreset } from './ball.ts'
import { hull3D } from './polyhedron.ts'
import { distance3, side3 } from './space.ts'
import { planeSets, insertionSets, diskSets, ballSets, hullSets } from './datasets.ts'

const levels = ['simple', 'challenge'] as const
const key = (ids: number[]) => [...ids].sort((a, b) => a - b).join(',')
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, a + ' differs from ' + b)

test('clipped Voronoi vertices belong to their owner, and a two-site cut bisects the window', () => {
  const rect: P2[] = [
    [0, 0],
    [10, 0],
    [10, 10],
    [0, 10],
  ]
  assert.deepEqual(clipCloser(rect, [3, 5], [7, 5]), [
    [0, 0],
    [5, 0],
    [5, 10],
    [0, 10],
  ])
  for (const level of levels)
    for (const site of planeSets[level]) {
      const full: P2[] = [
        [0, 0],
        [600, 0],
        [600, 340],
        [0, 340],
      ]
      const cell = planeSets[level]
        .filter((p) => p !== site)
        .reduce((c, rival) => clipCloser(c, site, rival), full)
      assert.ok(cell.length >= 3)
      for (const v of cell)
        for (const p of planeSets[level]) assert.ok(distance(v, site) <= distance(v, p) + 1e-6)
    }
})

test('Fortune circle events recover exactly the empty triangles and valid arc breakpoints', () => {
  for (const level of levels) {
    const sites = planeSets[level],
      events = fortuneEvents(sites)
    const circleTriples = events
      .filter((e) => e.action === 'circle')
      .map((e) => key(e.triple!))
      .sort()
    assert.deepEqual(circleTriples, emptyTriangles(sites).map(key).sort())
    assert.equal(events.filter((e) => e.action === 'site').length, sites.length)
    for (let k = 0; k < events.length; k++) {
      const e = events[k]
      if (k > 0) assert.ok(e.d > events[k - 1].d)
      if (e.action === 'site') {
        assert.equal(e.arcs[e.index], e.site)
        if (e.splitSite !== undefined) {
          assert.equal(e.arcs[e.index - 1], e.splitSite)
          assert.equal(e.arcs[e.index + 1], e.splitSite)
        }
      } else {
        assert.deepEqual(e.arcs.slice(e.index - 1, e.index + 1), [e.triple![0], e.triple![2]])
      }
      const d = e.d + Math.min(0.001, ((events[k + 1]?.d ?? e.d + 1) - e.d) / 3)
      let last = -Infinity
      for (let j = 1; j < e.arcs.length; j++) {
        const a = sites[e.arcs[j - 1]],
          b = sites[e.arcs[j]],
          x = breakpoint(a, b, d)
        close(beachY(a, x, d), beachY(b, x, d))
        assert.ok(x > last)
        last = x
      }
    }
  }
})

test('incremental legalization builds precisely the lower hull projection and preserves history location', () => {
  for (const level of levels) {
    const sites = insertionSets[level],
      mesh = insertSites(sites)
    assert.deepEqual(mesh.faces.map(key).sort(), emptyTriangles(sites).map(key).sort())
    const finalFlips = mesh.events.filter((e) => e.site === sites.length - 1 && e.action === 'flip')
    assert.equal(finalFlips.length, level === 'simple' ? 1 : 4)
    for (const event of mesh.events) {
      assert.equal(event.pending, event.queue.length)
      assert.ok(event.path.every((id) => insideTriangle(sites[event.site], mesh.history[id].tri, sites)))
    }
    for (const face of mesh.faces) {
      const vertices = face.map((i) => sites[i])
      const q: P2 = [
        vertices.reduce((s, p) => s + p[0], 0) / 3,
        vertices.reduce((s, p) => s + p[1], 0) / 3,
      ]
      const path = mesh.locate(q)
      const leaf = mesh.history[path[path.length - 1]]
      assert.equal(key(leaf.tri), key(face))
      assert.deepEqual(leaf.children, [])
      for (const id of path) assert.ok(insideTriangle(q, mesh.history[id].tri, sites))
    }
  }
})

test('constrained disk returns both two-site and three-site optimal certificates', () => {
  for (const level of levels) {
    const sites = diskSets[level],
      { calls, disk, events, support } = minimumDisk(sites)
    assert.ok(disk)
    assert.equal(support.length, level === 'simple' ? 2 : 3)
    assert.ok(sites.every((p) => distance(p, disk.center) <= disk.radius + 1e-8))
    for (const [id, call] of calls.entries()) {
      if (call.parent === undefined) {
        assert.equal(id, 0)
        assert.equal(call.count, sites.length)
        continue
      }
      const parent = calls[call.parent]
      const branch = parent.children.indexOf(id)
      assert.ok(branch === 0 || branch === 1)
      assert.equal(call.count, parent.count - 1)
      const action = branch === 0 ? 'descend' : 'outside'
      assert.ok(events.some((e) => e.call === call.parent && e.action === action && e.callsStarted === id))
      assert.deepEqual(call.boundary, branch === 0 ? parent.boundary : [...parent.boundary, call.count])
    }
    if (support.length === 2) close(disk.radius, distance(sites[support[0]], sites[support[1]]) / 2)
    else {
      const [a, b, c] = support.map((i) => sites[i])
      close(disk.radius, circumcircle(a, b, c)!.radius)
      assert.ok(insideTriangle(disk.center, [0, 1, 2], [a, b, c]))
    }
  }
})

test('core balls increase and the expanded result satisfies the claimed approximation', () => {
  const tetra = exactBall(
    [
      [1, 1, 1],
      [-1, -1, 1],
      [-1, 1, -1],
      [1, -1, -1],
    ],
    [0, 1, 2, 3],
  )
  close(tetra.radius, Math.sqrt(3))
  assert.equal(tetra.support.length, 4)
  for (const level of levels) {
    const points = ballSets[level],
      opt = exactBall(
        points,
        points.map((_, i) => i),
      )
    for (const eps of [0.02, 0.08, 0.25]) {
      const rounds = growCoreset(points, eps)
      const end = rounds[rounds.length - 1],
        returned = (1 + eps) * end.ball.radius
      assert.ok(end.accepted)
      assert.ok(returned <= (1 + eps) * opt.radius + 1e-7)
      assert.ok(points.every((p) => distance3(end.ball.center, p) <= returned + 1e-7))
      if (eps === 0.08) assert.ok(rounds.length >= (level === 'simple' ? 2 : 3))
      for (let j = 1; j < rounds.length; j++)
        assert.ok(rounds[j].ball.radius > rounds[j - 1].ball.radius)
    }
  }
})

test('the 3D hull encloses each inserted prefix and its horizon is the rim of the visible patch', () => {
  for (const level of levels) {
    const points = hullSets[level],
      { events } = hull3D(points)
    for (const e of events) {
      if (e.action === 'horizon') {
        for (const [a, b] of e.horizon) {
          assert.equal(e.visible.filter((t) => t.includes(a) && t.includes(b)).length, 1)
          assert.equal(e.triangles.filter((t) => t.includes(a) && t.includes(b)).length, 2)
        }
      }
      if (e.action === 'cone' || e.action === 'seed' || e.action === 'interior') {
        for (const [a, b, c] of e.triangles)
          for (const site of points.slice(0, e.p + 1)) {
            assert.ok(side3(points[a], points[b], points[c], site) <= 1e-8)
          }
        const vertices = new Set(e.triangles.flat())
        assert.equal(e.triangles.length, 2 * vertices.size - 4)
      }
    }
    if (level === 'challenge') {
      assert.ok(events.some((e) => e.visible.length >= 3))
      assert.ok(events.some((e) => e.action === 'interior'))
    }
  }
})

test('single-edge and mesh legalization agree on strict near-circle cases and a tie', () => {
  for (const [offset, expected] of [
    [-1e-10, 'inside'],
    [0, 'on'],
    [1e-10, 'outside'],
  ] as const) {
    const sites: P2[] = [
      [0, 0],
      [100, 5],
      [0, 10],
      [4, 8],
      [4 + offset, 2],
    ]
    const [a, , c, d, p] = sites.map(([x, y]) => ({ x, y }))
    assert.equal(circleSide(a, c, d, p), expected)
    assert.equal(circleSide(d, c, a, p), expected)
    const decisions = insertSites(sites).events.filter((e) => e.site === 4)
    const onAD = decisions.find(
      (e) => e.action === 'test' && e.edge?.includes(0) && e.edge.includes(3),
    )
    assert.equal(onAD?.position, expected)
    assert.equal(
      decisions.some((e) => e.action === 'flip' && e.edge?.includes(0) && e.edge.includes(3)),
      expected === 'inside',
    )
  }
})

test('a near-cocircular quadrilateral has two lower facets and a bisector through a corner emits it once', () => {
  const sites: P2[] = [
    [0, 0],
    [2, 0],
    [2, 2],
    [0, 2 - 1e-10],
  ]
  assert.deepEqual(emptyTriangles(sites).map(key).sort(), ['0,1,3', '1,2,3'])
  const cocircular: P2[] = [
    [0, 0],
    [2, 0],
    [2, 2],
    [0, 2],
  ]
  const cell = clippedCell(cocircular, 0, [
    [-1, -1],
    [3, -1],
    [3, 3],
    [-1, 3],
  ])
  assert.deepEqual(clippedNeighbors(cocircular, 0, cell), [1, 3])
  assert.deepEqual(
    clipCloser(
      [
        [0, 0],
        [2, 0],
        [2, 2],
        [0, 2],
      ],
      [0, 0],
      [2, 2],
    ),
    [
      [0, 0],
      [2, 0],
      [0, 2],
    ],
  )
})

test('uniform rescaling preserves sweep events, history location, and hull facets', () => {
  const scale = 1e-8
  const shrink = ([x, y]: P2): P2 => [scale * x, scale * y]
  const sites = planeSets.challenge
  const events = (a: P2[]) => fortuneEvents(a).map((e) => [e.action, e.site, e.arcs])
  assert.deepEqual(events(sites.map(shrink)), events(sites))
  const input = insertionSets.challenge
  const scaledMesh = insertSites(input.map(shrink))
  const mesh = insertSites(input)
  assert.deepEqual(scaledMesh.faces.map(key).sort(), mesh.faces.map(key).sort())
  assert.throws(() => mesh.locate([10000, 10000]), /outside/)
  assert.throws(
    () =>
      insertSites([
        [0, 0],
        [4, 0],
        [0, 4],
        [2, 0],
      ]),
    /edge split/,
  )
  assert.deepEqual(scaledMesh.locate(shrink([306, 198])), mesh.locate([306, 198]))
  assert.equal(
    insideTriangle(
      [2e-8, 2e-8],
      [0, 1, 2],
      [
        [0, 0],
        [1e-8, 0],
        [0, 1e-8],
      ],
    ),
    false,
  )
  const points = hullSets.challenge
  assert.deepEqual(
    hull3D(points.map(([x, y, z]) => [x * scale, y * scale, z * scale]))
      .facets.map(key)
      .sort(),
    hull3D(points).facets.map(key).sort(),
  )
})

test('minimum disks and balls retain small distances and certify cocircular inputs', () => {
  const scale = 1e-10
  const triangle: P2[] = [
    [0, 0],
    [2 * scale, 0],
    [scale, Math.sqrt(3) * scale],
  ]
  const disk = minimumDisk(triangle)
  assert.ok(disk.disk)
  close(disk.disk.radius / scale, 2 / Math.sqrt(3))
  assert.equal(disk.support.length, 3)
  const square: P2[] = [
    [0, 0],
    [2, 0],
    [2, 2],
    [0, 2],
  ]
  const tied = minimumDisk(square)
  assert.equal(tied.support.length, 2)
  close(distance(square[tied.support[0]], square[tied.support[1]]) / 2, tied.disk!.radius)
  const points: [number, number, number][] = [
    [scale, scale, scale],
    [-scale, -scale, scale],
    [-scale, scale, -scale],
    [scale, -scale, -scale],
  ]
  const ball = exactBall(points, [0, 1, 2, 3])
  close(ball.radius / scale, Math.sqrt(3))
  assert.equal(ball.support.length, 4)
  const stop = growCoreset(points, 0.03).at(-1)!
  assert.ok(
    points.every((p) => distance3(p, stop.ball.center) <= 1.03 * stop.ball.radius * (1 + 1e-13)),
  )
  assert.throws(() => growCoreset(points, NaN), /tolerance/)
})
