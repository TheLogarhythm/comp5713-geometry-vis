import type { Difficulty } from '../types.ts'
import { name, type P } from './graphics.ts'

export type Site = { p: P; id: string }
export function rangeSites(d: Difficulty): Site[] {
  const points: P[] = [
    [65, 225],
    [125, 135],
    [183, 95],
    [244, 212],
    [318, 156],
    [370, 264],
    [449, 171],
    [518, 85],
  ]
  if (d === 'challenge')
    points.push(
      [83, 56],
      [103, 180],
      [148, 279],
      [199, 153],
      [221, 67],
      [263, 259],
      [285, 175],
      [335, 43],
      [395, 128],
      [419, 299],
      [474, 83],
      [494, 203],
    )
  return points.map((p, i) => ({ p, id: name(i) }))
}
