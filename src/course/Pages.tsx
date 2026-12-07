import { useEffect, useState } from 'react'
import { Icon } from '../app/Artwork'
import { groups, isExamLecture } from '../app/catalog'
import type { ExampleId } from '../app/catalog'
import { CaseContext } from '../player/CaseBar'
import Hull from '../topics/hull'
import KdTree from '../topics/kd-tree'
import Delaunay from '../topics/delaunay'
import Runner from './Runner'
import {
  chapters,
  computedExamples,
  exampleDirectory,
  lectureFor,
  lectureHref,
  exampleHref,
  specialCases,
} from './registry'
import type { Chapter, Difficulty } from './types'
import { exerciseHref, practice } from '../app/practice'

const two = (n: number) => String(n).padStart(2, '0')

function RelatedExercises({ ids }: { ids: string[] }) {
  if (!ids.length) return null
  return (
    <div className="chapter-practice">
      <span>Exercises</span>
      {ids.map((id) => (
        <a key={id} href={exerciseHref(id)}>
          {id} <Icon name="arrow" size={14} />
        </a>
      ))}
    </div>
  )
}

function Directory() {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState(-1)
  const [examOnly, setExamOnly] = useState(false)
  const found = exampleDirectory.filter((e) => {
    if (examOnly && !isExamLecture(e.lecture)) return false
    const l = lectureFor(e.lecture)
    const haystack = (
      e.title +
      ' ' +
      l.title +
      ' ' +
      e.question +
      ' ' +
      groups[l.group] +
      ' ' +
      two(l.number)
    ).toLowerCase()
    return (
      (group < 0 || group === l.group) &&
      query
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((token) => haystack.includes(token))
    )
  })
  return (
    <main id="main" className="container course-directory">
      <p className="course-kicker">HKUST / COMP5713</p>
      <h1>Examples</h1>
      <p className="course-deck">
        Trace a small input by hand, then test your reasoning on a challenge. Final exam examples
        cover Lectures 01–08 and 10–17.
      </p>
      <div className="directory-tools">
        <label className="lecture-search">
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search examples"
            placeholder="Search examples"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          value={group}
          aria-label="Topic group"
          onChange={(e) => setGroup(Number(e.target.value))}
        >
          <option value={-1}>All topics</option>
          {groups.map((g, i) => (
            <option key={g} value={i}>
              {g}
            </option>
          ))}
        </select>
        <label className="exam-filter-check">
          <input
            type="checkbox"
            checked={examOnly}
            onChange={(e) => setExamOnly(e.target.checked)}
          />
          <span>Final exam only</span>
        </label>
        <span role="status">
          {found.length} {found.length === 1 ? 'example' : 'examples'}
        </span>
      </div>
      {groups.map((g, idx) => {
        const rows = found.filter((e) => lectureFor(e.lecture).group === idx)
        return (
          rows.length > 0 && (
            <section className="index-section" key={g}>
              <div>
                <h2>{g}</h2>
                {idx === 5 && <span className="exam-pill exam-pill-muted">Not on final</span>}
              </div>
              <div>
                {rows.map((e) => (
                  <a className="index-row" key={e.id} href={exampleHref(e.id)}>
                    <span>L{two(e.lecture)}</span>
                    <div>
                      <h3>{e.title}</h3>
                      <p>{e.question}</p>
                    </div>
                    <Icon name="arrow" />
                  </a>
                ))}
              </div>
            </section>
          )
        )
      })}
      {!found.length && (
        <div className="empty">
          <h2>No matching examples</h2>
          <button
            onClick={() => {
              setQuery('')
              setGroup(-1)
              setExamOnly(false)
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </main>
  )
}

function ChapterPage({ chapter }: { chapter: Chapter }) {
  const l = lectureFor(chapter.number)
  const onFinal = isExamLecture(l.number)
  const index = chapters.indexOf(chapter)
  const relevant = chapter.examples
    .map((id) => exampleDirectory.find((e) => e.id === id))
    .filter((e) => e !== undefined)
  return (
    <main id="main" className="container chapter-page">
      <nav className="chapter-crumb" aria-label="Breadcrumb">
        <a href="#/">Course map</a>
        <span>/</span>
        <span>Lecture {two(l.number)}</span>
      </nav>
      <header className="chapter-heading">
        <div className="chapter-kicker-row">
          <p className="course-kicker">
            Lecture {two(l.number)} · {groups[l.group]}
          </p>
          <span className={'exam-pill ' + (onFinal ? 'exam-pill-active' : 'exam-pill-muted')}>
            {onFinal ? 'Final exam topic' : 'Not on final exam'}
          </span>
        </div>
        <h1>{l.title}</h1>
        <p className="course-deck">{l.idea}</p>
        <span className="chapter-source">Course note · {l.file}</span>
      </header>
      <div className="chapter-layout">
        <aside className="chapter-aside">
          <h2>In this lecture</h2>
          <ol>
            {chapter.sections.map((s, i) => (
              <li key={i}>
                <button
                  onClick={() => {
                    const el = document.getElementById('section-' + i)
                    el?.focus({ preventScroll: true })
                    el?.scrollIntoView({ block: 'start' })
                  }}
                >
                  {s.title}
                </button>
              </li>
            ))}
          </ol>
        </aside>
        <div className="chapter-body">
          {relevant.length > 0 && (
            <div className="chapter-examples">
              {relevant.map((e) => (
                <a key={e.id} href={exampleHref(e.id)}>
                  <Icon name="play" size={16} />
                  <span>{e.title}</span>
                  <Icon name="arrow" size={15} />
                </a>
              ))}
            </div>
          )}
          {chapter.sections.map((s, i) => (
            <section className="lecture-section" key={i}>
              <header>
                <h2 id={'section-' + i} tabIndex={-1}>
                  {s.title}
                </h2>
                <span>
                  {/^(p|page)/i.test(s.pages)
                    ? s.pages
                    : (/^\d+$/.test(s.pages) ? 'p. ' : 'pp. ') + s.pages}
                </span>
              </header>
              {s.body.map((p, j) => (
                <p key={j}>{p}</p>
              ))}
              {s.takeaway && (
                <aside className="exam-takeaway" aria-label="Key exam takeaway">
                  <strong>Key intuition</strong>
                  <span>{s.takeaway}</span>
                </aside>
              )}
              {s.proof && (
                <details className="proof">
                  <summary>Proof idea</summary>
                  {(Array.isArray(s.proof) ? s.proof : [s.proof]).map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </details>
              )}
            </section>
          ))}
          <RelatedExercises ids={practice[l.number] ?? []} />
          <nav className="lecture-pager" aria-label="Other lectures">
            {[index - 1, index + 1].map(
              (i) =>
                chapters[i] && (
                  <a key={i} href={lectureHref(chapters[i].number)}>
                    <small>
                      {i < index ? 'Previous' : 'Next'} · L{two(chapters[i].number)}
                    </small>
                    {lectureFor(chapters[i].number).title}
                  </a>
                ),
            )}
          </nav>
        </div>
      </div>
    </main>
  )
}
function NotFound() {
  return (
    <main id="main" className="container empty">
      <h1>Page not found</h1>
      <a href="#/">Return to course map</a>
    </main>
  )
}

export default function Pages({ route, hash }: { route: string; hash: string }) {
  const chapter = route.startsWith('/lectures/')
    ? chapters.find((c) => two(c.number) === route.slice(10))
    : undefined
  const id = route.startsWith('/examples/') ? route.slice(10) : ''
  const info = exampleDirectory.find((e) => e.id === id)
  const title = chapter
    ? lectureFor(chapter.number).title
    : (info?.title ?? (route === '/examples' ? 'Examples' : 'Page not found'))
  useEffect(() => {
    document.title = title + ' · Computational Geometry Vis'
  }, [title])
  if (route === '/examples') return <Directory />
  if (chapter) return <ChapterPage key={chapter.number} chapter={chapter} />
  if (!info) return <NotFound />
  const special = Object.hasOwn(specialCases, id)
  const params = new URLSearchParams(hash.split('?')[1])
  const difficulty: Difficulty =
    params.get('case') === 'challenge' && params.get('preset') !== 'exercise' ? 'challenge' : 'simple'
  const data = computedExamples.find((e) => e.id === (id === 'delaunay' ? 'edge-legalization' : id))
  const descriptions = special ? specialCases[id as ExampleId] : data!.cases
  return (
    <main id="main" key={id + '/' + difficulty}>
      <CaseContext.Provider value={{ id, difficulty, descriptions, lecture: info.lecture }}>
        {id === 'convex-hull' ? (
          <Hull difficulty={difficulty} />
        ) : id === 'kd-tree' ? (
          <KdTree difficulty={difficulty} />
        ) : id === 'delaunay' && difficulty === 'simple' ? (
          <Delaunay />
        ) : data ? (
          <Runner
            example={data}
            difficulty={difficulty}
            title={id === 'delaunay' ? 'Delaunay edge flip' : data.title}
          />
        ) : (
          <NotFound />
        )}
      </CaseContext.Provider>
      <div className="container example-bottom">
        <a href={lectureHref(info.lecture)}>
          Read lecture {two(info.lecture)} · {lectureFor(info.lecture).title}
        </a>
        <RelatedExercises ids={practice[info.lecture] ?? []} />
      </div>
    </main>
  )
}
