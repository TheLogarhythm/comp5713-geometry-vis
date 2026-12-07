import { useEffect, useState } from 'react'
import { exercises, groups } from './catalog'
import type { Exercise } from './catalog'
import { lecturesByExercise, companionExample, exerciseHref } from './practice'
import { Icon } from './Artwork'
import { companionSolutions } from './companionSolutions'
import { RepresentativeFigure } from '../review/ProofFigures'
import './exercises.css'

type SetName = 'all' | 'review' | 'companion'
type Search = { q: string; set: SetName }
const setNames = { all: 'All', review: 'Review', companion: 'Companion' }
const isReview = (e: Exercise) => e.id.startsWith('Review')
const counts = {
  all: exercises.length,
  review: exercises.filter(isReview).length,
  companion: exercises.filter((e) => !isReview(e)).length,
}
const exampleNames = {
  'convex-hull': 'Convex hull',
  'kd-tree': 'k-d tree',
  delaunay: 'Delaunay flip',
}

function fromHash(): Search {
  const params = new URLSearchParams(window.location.hash.split('?')[1])
  const set = params.get('set')
  return { q: params.get('q') ?? '', set: set === 'review' || set === 'companion' ? set : 'all' }
}
function searchText(s: string) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[’'-]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}
function matches(e: Exercise, search: Search) {
  const review = isReview(e)
  if ((search.set === 'review' && !review) || (search.set === 'companion' && review)) return false
  const phrase = searchText(search.q)
  if (!phrase) return true
  const reviewId = phrase.match(/^review\s*(\d+)$/)
  if (reviewId) return e.id === 'Review ' + String(Number(reviewId[1])).padStart(2, '0')
  const companionId =
    phrase.match(/^(?:companion\s*)?e\s*(\d+)$/) ?? phrase.match(/^companion\s+(\d+)$/)
  if (companionId) return e.id === 'E' + Number(companionId[1])
  const haystack = searchText(
    [
      e.id,
      e.title,
      groups[e.group],
      review ? 'review' : 'companion',
      e.example ? exampleNames[e.example] : '',
    ].join(' '),
  )
  return phrase.split(/\s+/).every((word) => haystack.includes(word))
}

export function ExerciseLinks({ item }: { item: Exercise }) {
  const chapters = lecturesByExercise.get(item.id) ?? []
  const related = companionExample[item.id]
  return (
    <div className="practice-links">
      {chapters.map((chapter) => (
        <a key={chapter} href={'#/lectures/' + String(chapter).padStart(2, '0')}>
          Read lecture {String(chapter).padStart(2, '0')}
        </a>
      ))}
      {related && !item.example && (
        <a href={'#/examples/' + related + '?case=simple'}>Explore related example</a>
      )}
      {item.example && (
        <a href={'#/examples/' + item.example + '?preset=exercise'}>
          Open {exampleNames[item.example]} example
        </a>
      )}
    </div>
  )
}

function ExerciseRow({ item }: { item: Exercise }) {
  if (isReview(item)) {
    return (
      <article className="ex-entry">
        <a className="ex-problem-link" href={exerciseHref(item.id)}>
          <span className="ex-id">{item.id}</span>
          <span className="ex-title">
            {item.title}
            <span className="ex-topic">{groups[item.group]}</span>
          </span>
          <Icon name="arrow" size={16} />
        </a>
      </article>
    )
  }
  const solution = companionSolutions[item.id]
  return (
    <article className="ex-entry">
      <details>
        <summary>
          <span className="ex-id">{item.id}</span>
          <span className="ex-title">
            {item.title}
            <span className="ex-topic">{groups[item.group]}</span>
          </span>
          <span className="ex-hint-label">
            Practice{' '}
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="m4 6 4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </summary>
        <div className="ex-hint">
          <p className="companion-prompt">{solution.problem}</p>
          <details className="companion-disclosure">
            <summary>Hint</summary>
            <p>{item.hint}</p>
          </details>
          <details className="companion-disclosure">
            <summary>Worked solution</summary>
            {solution.answer.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {item.id === 'E14' && <RepresentativeFigure />}
          </details>
          <ExerciseLinks item={item} />
        </div>
      </details>
    </article>
  )
}
export default function Exercises() {
  const [search, setSearch] = useState<Search>(fromHash)
  useEffect(() => {
    const sync = () => setSearch(fromHash())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  function update(next: Search) {
    setSearch(next)
    const params = new URLSearchParams()
    if (next.q) params.set('q', next.q)
    if (next.set !== 'all') params.set('set', next.set)
    const query = params.toString()
    window.history.replaceState(
      window.history.state,
      '',
      '#/exercises' + (query ? '?' + query : ''),
    )
  }
  const rows = exercises.filter((item) => matches(item, search))
  return (
    <main id="main" className="container ex-page">
      <header className="ex-heading">
        <h1>Exercises</h1>
        <p>
          Each problem has a hint and a worked solution. Open either when you are ready to check your reasoning.
        </p>
      </header>
      <div className="ex-tools">
        <label className="ex-search">
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <circle cx="10.5" cy="10.5" r="6.25" />
            <path d="m15.2 15.2 5.2 5.2" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            aria-label="Search exercises"
            placeholder="Search by topic or exercise number"
            value={search.q}
            onChange={(e) => update({ ...search, q: e.target.value })}
          />
        </label>
        <div role="group" aria-label="Exercise set" className="ex-filters">
          {(Object.keys(setNames) as SetName[]).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={search.set === name}
              onClick={() => update({ ...search, set: name })}
            >
              {setNames[name]} <small>{counts[name]}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="ex-results-info" role="status">
        {rows.length} {rows.length === 1 ? 'exercise' : 'exercises'}
        {search.q.trim() && <> matching “{search.q.trim()}”</>}
      </div>
      {rows.length ? (
        ['review', 'companion'].map((set) => {
          const entries = rows.filter((e) => (set === 'review' ? isReview(e) : !isReview(e)))
          if (!entries.length) return null
          return (
            <section className="ex-set" key={set}>
              <h2>{set === 'review' ? 'Review set' : 'Companion set'}</h2>
              <div className="ex-list">
                {entries.map((item) => (
                  <ExerciseRow item={item} key={item.id} />
                ))}
              </div>
            </section>
          )
        })
      ) : (
        <div className="ex-empty">
          <h2>No matching exercises</h2>
          <p>Try a topic such as “Voronoi” or a problem number such as “Review 07”.</p>
          <button type="button" onClick={() => update({ q: '', set: 'all' })}>
            Show all exercises
          </button>
        </div>
      )}
    </main>
  )
}
