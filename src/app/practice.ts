export const practice: Record<number, string[]> = {
  1: ['E1', 'Review 01'],
  2: ['E2', 'Review 02', 'Review 03'],
  3: ['E3', 'E4', 'Review 04', 'Review 05', 'Review 06'],
  4: ['Review 07'],
  5: ['E5', 'Review 08', 'Review 09'],
  6: ['E7', 'Review 13'],
  7: ['Review 12', 'Review 14'],
  8: ['E6', 'Review 10', 'Review 11'],
  10: ['E8', 'Review 15'],
  11: ['E9', 'Review 16', 'Review 17', 'Review 20'],
  12: ['Review 16'],
  13: ['Review 18'],
  14: ['E10', 'Review 19'],
  15: ['E11', 'Review 20', 'Review 21'],
  16: ['E12', 'Review 22', 'Review 23'],
  17: ['E13', 'E14', 'Review 24', 'Review 25', 'Review 26'],
}
export function exerciseHref(id: string) {
  return id.startsWith('Review ')
    ? '#/exercises/review-' + id.slice('Review '.length)
    : '#/exercises?q=' + encodeURIComponent(id)
}

export const lecturesByExercise = new Map<string, number[]>()
for (const [number, ids] of Object.entries(practice)) {
  for (const id of ids) {
    const list = lecturesByExercise.get(id) ?? []
    list.push(Number(number))
    lecturesByExercise.set(id, list)
  }
}
export const companionExample: Record<string, string> = {
  'Review 01': 'divide-conquer-hull',
  'Review 02': 'segment-sweep',
  'Review 03': 'segment-sweep',
  'Review 08': 'line-zone',
  'Review 09': 'point-line-duality',
  'Review 10': 'kirkpatrick-hierarchy',
  'Review 11': 'kirkpatrick-hierarchy',
  'Review 12': 'backward-analysis',
  'Review 13': 'trapezoid-history',
  'Review 14': 'trapezoid-history',
  'Review 15': 'voronoi-cells',
  'Review 17': 'edge-legalization',
  'Review 18': 'enclosing-disk',
  'Review 19': 'coreset-ball',
  'Review 20': 'spatial-hull',
  'Review 21': 'spatial-hull',
  'Review 22': 'compressed-quadtree',
  'Review 23': 'compressed-quadtree',
  'Review 24': 'well-separated-pairs',
  'Review 25': 'well-separated-pairs',
  'Review 26': 'geometric-spanner',
  E2: 'segment-sweep',
  E4: 'range-tree',
  E5: 'point-line-duality',
  E6: 'kirkpatrick-hierarchy',
  E7: 'trapezoid-history',
  E8: 'voronoi-cells',
  E10: 'coreset-ball',
  E11: 'spatial-hull',
  E12: 'approximate-neighbor',
  E13: 'geometric-spanner',
  E14: 'well-separated-pairs',
}
