import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hullTrace, monotoneHull } from './algorithm.ts'
import { challengePoints } from './challenge.ts'

test('the 22-site challenge makes O pop five consecutive upper-chain candidates', () => {
  assert.equal(challengePoints.length, 22)
  assert.equal(new Set(challengePoints.map(({ x, y }) => x + '/' + y)).size, 22)
  const trace = hullTrace(challengePoints, false)
  const insertion = trace.filter((step) => step.pass === 'Upper' && step.candidate?.id === 'O')
  const pops = insertion.filter((step) => step.line === 5)
  assert.deepEqual(
    pops.map((step) => step.triple[1].id),
    ['N', 'M', 'L', 'J', 'I'],
  )
  for (const pop of pops) assert((pop.turn ?? 0) > 0)
  const after = insertion.at(-1)!
  assert.equal(after.line, 6)
  assert.deepEqual(
    after.upper.map((site) => site.id),
    ['A', 'B', 'C', 'D', 'O'],
  )
})

test('the challenge distinguishes strict extreme vertices from flat boundary sites', () => {
  const extremes = monotoneHull(challengePoints)
  const all = monotoneHull(challengePoints, true)
  assert.deepEqual(
    extremes.map((p) => p.id),
    ['A', 'B', 'C', 'D', 'O', 'T', 'U', 'V'],
  )
  assert.deepEqual(
    all.map((p) => p.id),
    ['A', 'B', 'C', 'D', 'O', 'T', 'U', 'V', 'Q', 'G'],
  )

  // Check the directed supporting half-planes independently of the stack trace.
  for (let i = 0; i < extremes.length; i++) {
    const a = extremes[i],
      b = extremes[(i + 1) % extremes.length]
    assert(challengePoints.every((p) => (b.x - a.x) * (p.y - a.y) <= (b.y - a.y) * (p.x - a.x)))
  }
})
