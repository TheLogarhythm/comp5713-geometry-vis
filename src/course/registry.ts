import { chapters as earlyChapters, examples as early } from './early'
import { chapters as middleChapters, examples as middle } from './middle'
import { chapters as advancedChapters, examples as advanced } from './advanced'
import { examples as featured, lectures } from '../app/catalog'

export const chapters = [...earlyChapters, ...middleChapters, ...advancedChapters].sort(
  (a, b) => a.number - b.number,
)
export const computedExamples = [...early, ...middle, ...advanced]
export const specialCases = {
  'convex-hull': {
    simple: 'Trace the five sites from Companion E1 by hand.',
    challenge: 'Insert 22 sites. Predict which candidates the high point O will remove.',
  },
  'kd-tree': {
    simple: 'Move a rectangle over eight sites and follow the search tree.',
    challenge:
      'Compare a compact query with a horizontal strip over 32 sites. Both report eight sites.',
  },
  delaunay: {
    simple: 'Move the fourth vertex across the circumcircle in Companion E9.',
    challenge: 'Insert a site into a triangulation and follow the chain of local legality tests.',
  },
}
export const exampleDirectory = [
  ...featured.map((e) => ({
    id: e.id,
    title: e.title,
    lecture: e.id === 'convex-hull' ? 1 : e.id === 'kd-tree' ? 4 : 12,
    question: e.question,
  })),
  ...computedExamples.map(({ id, title, lecture, question }) => ({ id, title, lecture, question })),
].sort((a, b) => a.lecture - b.lecture)

export const lectureHref = (n: number) => '#/lectures/' + String(n).padStart(2, '0')
export const exampleHref = (id: string) => '#/examples/' + id
export function lectureFor(n: number) {
  return lectures.find((l) => l.number === n)!
}
