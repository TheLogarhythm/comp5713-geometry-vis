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
    simple: 'Build the upper boundary of five sites. When D arrives, decide whether C still belongs on it.',
    challenge: 'Insert 22 sites. Predict which candidates the high point O will remove.',
  },
  'kd-tree': {
    simple: 'Trace a rectangle over eight sites. At each cell, decide whether to skip it, report all its sites, or open its children.',
    challenge:
      'Compare a compact query with a horizontal strip over 32 sites. Both report eight sites.',
  },
  delaunay: {
    simple: 'Start with diagonal AC. Move D inside, onto, or outside the circle through ABC to see when AC flips.',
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
