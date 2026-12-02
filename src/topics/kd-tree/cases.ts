import type { Rect, Site } from './algorithm.ts'

export const domain: Rect = { left: 0, right: 100, bottom: 0, top: 60 }
export const simpleSites: Site[] = [
  { id: 'A', x: 11, y: 14 },
  { id: 'B', x: 23, y: 55 },
  { id: 'C', x: 31, y: 33 },
  { id: 'D', x: 44, y: 20 },
  { id: 'E', x: 58, y: 48 },
  { id: 'F', x: 67, y: 12 },
  { id: 'G', x: 78, y: 37 },
  { id: 'H', x: 89, y: 53 },
]
const offsets = [
  [0, 2],
  [4, 10],
  [8, 0],
  [12, 7],
  [16, 3],
  [19, 13],
  [11, 15],
  [1, 17],
]
export const clusteredSites: Site[] = [
  [6, 7],
  [35, 32],
  [61, 8],
  [72, 36],
].flatMap(([cx, cy], g) =>
  offsets.map(([dx, dy], i) => ({ id: 'ABCD'[g] + (i + 1), x: cx + dx, y: cy + dy })),
)
export const simpleQueries = {
  exercise: { label: 'Review 07 · Range query', box: { left: 0, right: 64, bottom: 0, top: 40 } },
  boundary: { label: 'Site on the boundary', box: { left: 31, right: 67, bottom: 12, top: 33 } },
  full: { label: 'All sites', box: domain },
  empty: { label: 'Empty result', box: { left: 80, right: 96, bottom: 8, top: 20 } },
}
export const challengeQueries = {
  cluster: { label: 'Compact cluster', box: { left: 0, right: 30, bottom: 0, top: 27 } },
  strip: { label: 'Horizontal strip', box: { left: 0, right: 100, bottom: 6, top: 15 } },
  boundary: {
    label: 'Boundary through two clusters',
    box: { left: 25, right: 72, bottom: 9, top: 46 },
  },
  full: { label: 'All sites', box: domain },
}
