import { useRef, useState } from 'react'
import { groups, examples, lectures, isExamLecture } from './catalog'
import { practice } from './practice'
import { HeroPlot, Icon, Thumbnail } from './Artwork'

const shortGroups = [
  'Hulls & search',
  'Point location',
  'Voronoi & Delaunay',
  'Balls & hulls',
  'Proximity',
  'Further topics',
]
const two = (n: number) => String(n).padStart(2, '0')
function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  })
}

export default function Home() {
  const [search, setSearch] = useState('')
  const [examOnly, setExamOnly] = useState(false)

  const queryField = useRef<HTMLInputElement>(null)
  const needle = search.trim().toLowerCase()
  const rows = lectures.filter((l) => {
    if (examOnly && !isExamLecture(l.number)) return false
    return [two(l.number), l.title, groups[l.group], l.file, l.idea, l.example, ...(practice[l.number] ?? [])]
      .join(' ')
      .toLowerCase()
      .includes(needle)
  })
  function selectGroup(g: number) {
    setSearch('')
    requestAnimationFrame(() => {
      const element = document.getElementById('group-' + g)
      if (element) {
        element.focus({ preventScroll: true })
        scrollToId(element.id)
      }
    })
  }
  return (
    <main id="main" className="container home-page">
      <section className="hero" aria-labelledby="course-map">
        <div className="hero-copy">
          <div className="course-code">
            <span />
            HKUST <b>/</b> COMP5713
          </div>
          <h1 id="course-map">
            Course <em>map</em>
          </h1>
          <p>
            Explore algorithms from the Fall 2026 computational geometry course taught by{' '}
            <a href="https://www.cse.ust.hk/~scheng/">Professor Siu-Wing Cheng</a>.
          </p>
          <div className="hero-actions">
            <button className="primary" onClick={() => scrollToId('lectures')}>
              Browse lectures <Icon name="book" size={16} />
            </button>
            <a className="plain hero-directory" href="#/examples">
              Explore examples <Icon name="arrow" size={16} />
            </a>
          </div>
        </div>
        <HeroPlot />
      </section>
      <nav className="topic-strip" aria-label="Course topics">
        {shortGroups.map((short, i) => (
          <button key={short} onClick={() => selectGroup(i)} title={groups[i]}>
            <span className="topic-symbol" aria-hidden="true">
              <GroupGlyph i={i} />
            </span>
            {short}
          </button>
        ))}
      </nav>
      <section className="example-index" id="examples" aria-labelledby="examples-title">
        <div className="section-head">
          <div>
            <h2 id="examples-title">Featured examples</h2>
            <p>Change the input, follow each decision, and inspect the code.</p>
          </div>
          <a className="all-examples" href="#/examples">
            All examples <Icon name="arrow" size={15} />
          </a>
        </div>
        <div className="example-cards">
          {examples.map((l) => (
            <a className={'example-card card-' + l.id} key={l.id} href={'#/examples/' + l.id}>
              <div className="card-art">
                <Thumbnail id={l.id} />
              </div>
              <div className="card-text">
                <span className="card-method">
                  L{l.lecture} <i /> {l.method}
                </span>
                <h3>{l.title}</h3>
                <p>{l.question}</p>
                <span className="card-launch" aria-hidden="true">
                  <Icon name="arrow" size={17} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>
      <section className="lecture-index" id="lectures" aria-labelledby="lectures-title">
        <div className="section-head">
          <div>
            <h2 id="lectures-title">Lecture directory</h2>
            <p>
              Final exam covers Lectures 01–08 &amp; 10–17 (16 lectures). Lectures 18–20 are excluded
              from the final.
            </p>
          </div>
          <div className="lecture-tools">
            <div className="scope-toggle" role="group" aria-label="Lecture scope filter">
              <button
                type="button"
                aria-pressed={!examOnly}
                onClick={() => setExamOnly(false)}
              >
                All 19
              </button>
              <button
                type="button"
                aria-pressed={examOnly}
                onClick={() => setExamOnly(true)}
              >
                Final exam (16)
              </button>
            </div>
            <label className="lecture-search">
              <Icon name="search" size={17} />
              <input
                ref={queryField}
                type="search"
                aria-label="Search lectures"
                placeholder="Search lectures"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
          </div>
        </div>
        <div className="directory-grid">
          {groups.map((g, i) => {
            const matches = rows.filter((r) => r.group === i)
            if (!matches.length) return null
            const excludedGroup = i === 5
            return (
              <section
                key={g}
                className={'directory-group' + (excludedGroup ? ' directory-group-muted' : '')}
                aria-labelledby={'group-' + i}
              >
                <h3 tabIndex={-1} id={'group-' + i}>
                  <GroupGlyph i={i} />
                  {g}
                  {excludedGroup && <span className="exam-pill exam-pill-muted">Not on final</span>}
                </h3>
                <ul>
                  {matches.map((l) => (
                    <li key={l.number}>
                      <a className="lecture-row" href={'#/lectures/' + two(l.number)}>
                        <span className="lecture-number">L{two(l.number)}</span>
                        <span>{l.title}</span>
                        <Icon name="arrow" size={15} />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
        {!rows.length && (
          <div className="empty">
            <h3>No matching lectures</h3>
            <p>Try a lecture number or a term like “convex hull”.</p>
            <button
              onClick={() => {
                setSearch('')
                queryField.current?.focus()
              }}
            >
              Clear search
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

function GroupGlyph({ i }: { i: number }) {
  const ds = [
    'M2 14 5 5 13 3 18 10 12 16Z M5 5l7 11',
    'M2 4h16v12H2z M8 4v12m0-6h10m-5 0v6',
    'm2 10 5-6 8 2 3 8-8 3z M7 4l3 13 5-11 M2 10l8 7',
    'M15 4a7 7 0 1 1-8-1 7 7 0 0 1 8 1z M4 12l9-8 3 9z',
    'm2 6 4-3 3 4-5 3z m10 7 3-4 4 3-3 4z M7 7l7 5',
    'M2 15c2-9 5-13 8-7s5 5 8-4 M2 16h16',
  ]
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinejoin="round"
    >
      <path d={ds[i]} />
    </svg>
  )
}
