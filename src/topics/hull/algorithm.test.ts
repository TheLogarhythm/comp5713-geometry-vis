import test from 'node:test'
import assert from 'node:assert/strict'
import { hullTrace, monotoneHull, orient } from './algorithm.ts'
import type { Site } from './algorithm.ts'

function sites(xy: number[][]): Site[] {
  return xy.map(([x, y], i) => ({ id: String.fromCharCode(65 + i), x, y }))
}
const e1 = sites([
  [0, 0],
  [1, 3],
  [2, 1],
  [3, 4],
  [4, 0],
])
const ids = (p: Site[]) => p.map((v) => v.id).join('')

test('Companion E1 uses the upper chain B,C,D decision and both final chains', () => {
  const trace = hullTrace(e1, false)
  assert.equal(ids(monotoneHull(e1)), 'ABDE')
  const decision = trace.findIndex((s) => s.line === 4 && ids(s.triple) === 'BCD')
  assert.ok(decision > 0)
  assert.equal(trace[decision].turn, 5)
  assert.equal(ids(trace[decision].upper), 'ABC')
  assert.equal(ids(trace[decision + 1].upper), 'AB')
  assert.equal(trace[decision + 1].line, 5)
  assert.equal(ids(trace.at(-1)!.lower), 'EA')
  assert.equal(ids(trace.at(-1)!.hull!), 'ABDE')
})

test('collinear boundary toggle switches between extreme and all sites', () => {
  const horizontal = sites([
    [2, 0],
    [0, 0],
    [1, 0],
    [1, 0],
  ])
  assert.equal(ids(monotoneHull(horizontal)), 'BA')
  assert.equal(ids(monotoneHull(horizontal, true)), 'BCA')
  const square = sites([
    [0, 0],
    [0, 1],
    [0, 2],
    [2, 2],
    [2, 0],
    [1, 1],
  ])
  assert.equal(ids(monotoneHull(square)), 'ACDE')
  assert.equal(ids(monotoneHull(square, true)), 'ABCDE')
})

test('empty, identical, vertical and two-point inputs produce unique endpoints', () => {
  assert.deepEqual(monotoneHull([]), [])
  assert.equal(
    ids(
      monotoneHull(
        sites([
          [2, 2],
          [2, 2],
        ]),
      ),
    ),
    'A',
  )
  assert.equal(
    ids(
      monotoneHull(
        sites([
          [0, 1],
          [0, -1],
        ]),
      ),
    ),
    'BA',
  )
  assert.equal(
    ids(
      monotoneHull(
        sites([
          [0, 1],
          [0, -1],
          [0, 0],
        ]),
        true,
      ),
    ),
    'BCA',
  )
})

test('strict hull encloses every original point in clockwise order', () => {
  for (let seed = 0; seed < 35; seed++) {
    const points = sites(
      Array.from({ length: 20 }, (_, i) => [(17 * i + seed) % 11, (i * i + seed * i) % 13]),
    )
    const hull = monotoneHull(points)
    for (let i = 0; i < hull.length; i++) {
      const a = hull[i],
        b = hull[(i + 1) % hull.length]
      assert.ok(points.every((p) => orient(a, b, p) <= 0))
      assert.ok(orient(a, b, hull[(i + 2) % hull.length]) < 0)
    }
  }
})
