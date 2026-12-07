import type { Difficulty, Frame, Mark } from '../types.ts'
import { cross, name, point, line, type P } from './graphics.ts'

// SVG y increases downward. A positive screen determinant is a geometric right turn.
export function supportingEdges(difficulty: Difficulty): Frame[] {
  const sites: P[] =
    difficulty === 'simple'
      ? [
          [105, 225],
          [200, 66],
          [446, 107],
          [280, 143],
        ]
      : [
          [58, 214],
          [142, 56],
          [220, 199],
          [265, 103],
          [331, 34],
          [466, 97],
          [517, 227],
          [369, 290],
          [228, 260],
        ]
  const frames: Frame[] = []
  const certified: Mark[] = []
  for (let i = 0; i < sites.length; i++)
    for (let j = i + 1; j < sites.length; j++) {
      const turns = sites.map((p, k) =>
        k === i || k === j ? 0 : Math.sign(cross(sites[i], sites[j], p)),
      )
      const positive = turns.filter((x) => x > 0).length,
        negative = turns.filter((x) => x < 0).length
      const supports = !positive || !negative
      const marks: Mark[] = [...certified, line(sites[i], sites[j], 'accent', true)]
      sites.forEach((p, k) =>
        marks.push(
          point(p, name(k), k === i || k === j ? 'active' : turns[k] > 0 ? 'ink' : 'accent'),
        ),
      )
      frames.push({
        line: supports ? 2 : 3,
        key: supports,
        message: supports
          ? 'All other sites lie on one side of ' + name(i) + name(j) + ', so it is a hull edge.'
          : 'Sites lie on both sides of ' + name(i) + name(j) + ', so the segment is inside the hull.',
        marks,
        values: [
          ['Pair', name(i) + name(j)],
          ['Right / left of directed line', positive + ' / ' + negative],
          ['Certified edges', String(certified.length + Number(supports))],
        ],
      })
      if (supports) certified.push(line(sites[i], sites[j], 'active'))
    }
  frames.push({
    line: 4,
    key: true,
    message: 'The supporting segments form the boundary of the convex hull.',
    marks: [...certified, ...sites.map((p, i) => point(p, name(i)))],
    values: [
      ['Hull edges', String(certified.length)],
      ['Unordered pairs', String((sites.length * (sites.length - 1)) / 2)],
    ],
  })
  return frames
}
