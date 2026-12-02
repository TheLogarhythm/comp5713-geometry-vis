import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { circleSide, circumcircle, localEdgeFlip } from './edgeFlip.ts'

const a = { x: 0, y: 0 },
  b = { x: 2, y: 0 },
  c = { x: 2, y: 2 }

test('Companion E9 changes AC to BD and proves the reverse flip ineligible', () => {
  const result = localEdgeFlip(a, b, c, { x: 0, y: 1 })
  assert.equal(result.position, 'inside')
  assert.equal(result.diagonal, 'BD')
  assert.equal(result.finalPosition, 'outside')
  assert.deepEqual(result.firstCircle, { x: 1, y: 1, radius: Math.SQRT2 })
  assert.deepEqual(result.finalCircle, { x: 1, y: 0.5, radius: Math.hypot(1, 0.5) })
})

test('a cocircular square retains its current diagonal', () => {
  const result = localEdgeFlip(a, b, c, { x: 0, y: 2 })
  assert.equal(result.position, 'on')
  assert.equal(result.diagonal, 'AC')
  assert.equal(result.finalPosition, 'on')
})

test('an outside site keeps AC; reversing orientation preserves the circle decision', () => {
  const d = { x: -0.75, y: 1.5 }
  assert.equal(localEdgeFlip(a, b, c, d).diagonal, 'AC')
  for (const p of [d, { x: 0, y: 1 }, { x: 0, y: 2 }]) {
    assert.equal(circleSide(a, b, c, p), circleSide(c, b, a, p))
  }
  assert.equal(localEdgeFlip(c, b, a, { x: 0, y: 1 }).diagonal, 'BD')
})

test('rejects a fourth point on AC or inside triangle ABC and a collinear circle', () => {
  for (const d of [{ x: 1, y: 1 }, { x: 1, y: 0.25 }, a]) {
    assert.throws(() => localEdgeFlip(a, b, c, d))
  }
  assert.throws(() => circumcircle(a, b, { x: 3, y: 0 }))
})
