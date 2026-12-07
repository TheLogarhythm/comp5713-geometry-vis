import test from 'node:test'
import assert from 'node:assert/strict'
import { layoutStructure } from './structureLayout.ts'

const node = (id: string, ...children: string[]) => ({ id, label: id, children })

test('binary decision branches keep their order even with an unbalanced subtree', () => {
  const { boxes } = layoutStructure([
    node('test', 'yes', 'no'), node('no'), node('yes', 'A', 'B'), node('A'), node('B'),
  ])
  const at = (id: string) => boxes.find((box) => box.id === id)!
  assert.ok(at('yes').x < at('test').x && at('test').x < at('no').x)
  assert.ok(at('B').x + at('B').width / 2 < at('no').x - at('no').width / 2)
  assert.ok(at('A').x < at('yes').x && at('yes').x < at('B').x)
})

test('a shared history node appears once and receives links from both levels', () => {
  const { boxes, edges } = layoutStructure([
    node('root', 'long route', 'shared'), node('long route', 'shared'), node('shared'),
  ])
  assert.equal(boxes.filter((box) => box.id === 'shared').length, 1)
  assert.deepEqual(edges.filter((edge) => edge.to === 'shared').map((edge) => edge.from), ['root', 'long route'])
  assert.ok(boxes.find((box) => box.id === 'shared')!.y > boxes.find((box) => box.id === 'long route')!.y)
  assert.ok(edges.find((edge) => edge.from === 'root' && edge.to === 'shared')!.points.split(' ').length > 2)
})

test('the arc order runs left to right and can revisit the same site', () => {
  const { boxes, edges } = layoutStructure([
    { ...node('left', 'new arc'), label: 'A' }, { ...node('new arc', 'right'), label: 'B' },
    { ...node('right'), label: 'A' },
  ], 'right')
  assert.deepEqual(boxes.map((n) => n.label), ['A', 'B', 'A'])
  assert.ok(boxes[0].x < boxes[1].x && boxes[1].x < boxes[2].x)
  assert.equal(new Set(boxes.map((n) => n.y)).size, 1)
  assert.equal(edges.length, 2)
})
