import type { Site } from './algorithm.ts'

// The late high point removes several consecutive candidates from the upper chain.
export const challengePoints: Site[] = [
  [-1.5, 0],
  [-1.25, 1.75],
  [-1, 3],
  [-0.75, 3.5],
  [-0.5, 1],
  [-0.25, 2.25],
  [0, 0],
  [0.25, 2.75],
  [0.5, 3],
  [1, 2.75],
  [1.25, 0.75],
  [1.75, 2.25],
  [2, 1.5],
  [2.25, 0.5],
  [2.5, 4.5],
  [3, 2.5],
  [3.25, 0],
  [3.75, 3],
  [4.25, 1.25],
  [4.75, 2.75],
  [5.25, 1.75],
  [5.75, 0],
].map(([x, y], i) => ({ x, y, id: String.fromCharCode(65 + i) }))
