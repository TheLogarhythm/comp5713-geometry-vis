import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildTree, rangeQuery } from './algorithm.ts'
import { challengeQueries, clusteredSites, domain } from './cases.ts'

test('challenge queries over 32 unique sites agree with exhaustive closed-rectangle tests', () => {
  assert.equal(clusteredSites.length, 32)
  assert.equal(new Set(clusteredSites.map((s) => s.id)).size, 32)
  const tree = buildTree(clusteredSites, domain)
  for (const { box } of Object.values(challengeQueries)) {
    const expected = clusteredSites
      .filter((p) => box.left <= p.x && p.x <= box.right && box.bottom <= p.y && p.y <= box.top)
      .map((p) => p.id)
      .sort()
    const final = rangeQuery(tree, box).at(-1)!
    assert.deepEqual([...final.reported].sort(), expected)
    assert.equal(new Set(final.visited).size, final.visited.length)
  }
})

test('equal-size cluster and strip results require different numbers of cell visits', () => {
  const tree = buildTree(clusteredSites, domain)
  const compact = rangeQuery(tree, challengeQueries.cluster.box).at(-1)!
  const strip = rangeQuery(tree, challengeQueries.strip.box).at(-1)!
  assert.deepEqual([...compact.reported].sort(), ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'])
  assert.deepEqual([...strip.reported].sort(), ['A1', 'A3', 'A4', 'A5', 'C1', 'C3', 'C4', 'C5'])
  assert(compact.visited.length < strip.visited.length)
})
