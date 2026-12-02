import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildTree, containsPoint, rangeQuery } from './algorithm.ts'
import type { Rect, Site } from './algorithm.ts'

const domain: Rect = { left: 0, right: 10, bottom: 0, top: 10 }
const sites: Site[] = [
  { id: 'A', x: 1, y: 1 },
  { id: 'B', x: 3, y: 8 },
  { id: 'C', x: 5, y: 5 },
  { id: 'D', x: 5, y: 5 },
  { id: 'E', x: 5, y: 1 },
  { id: 'F', x: 9, y: 8 },
]
const root = buildTree(sites, domain)
function result(box: Rect) {
  return rangeQuery(root, box).at(-1)!.reported
}

test('closed queries agree with exhaustive search, including zero-area and split-line queries', () => {
  for (let left = 0; left <= 10; left += 1) {
    for (let right = left; right <= 10; right += 1) {
      for (const [bottom, top] of [
        [0, 10],
        [5, 5],
        [1, 8],
        [3, 6],
      ]) {
        const box = { left, right, bottom, top }
        assert.deepEqual(
          result(box).sort(),
          sites
            .filter((p) => containsPoint(box, p))
            .map((p) => p.id)
            .sort(),
        )
      }
    }
  }
})
test('a fully covered cell emits its sites and avoids querying descendants', () => {
  const steps = rangeQuery(root, domain)
  assert.equal(steps.at(-1)!.visited.length, 1)
  assert.equal(steps.at(-1)!.reported.length, sites.length)
  assert.equal(steps[0].reported.length, 0)
})
test('disjoint roots prune immediately; empty trees return the empty set', () => {
  const outside = { left: 11, right: 12, bottom: 0, top: 5 }
  assert.deepEqual(result(outside), [])
  assert.equal(rangeQuery(root, outside).at(-2)!.action, 'prune')
  assert.deepEqual(rangeQuery(buildTree([], domain), domain).at(-1)!.reported, [])
})
