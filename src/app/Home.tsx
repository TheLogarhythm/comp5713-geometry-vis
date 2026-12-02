import { useRef, useState } from 'react'
import { groups, examples, lectures } from './catalog'
import { HeroPlot, Icon, Thumbnail } from './Artwork'

const shortGroups = [
  'Hulls & search',
  'Point location',
  'Voronoi & Delaunay',
  'Balls & hulls',
  'Proximity',
  'Further topics',
]
const practice: Record<number, string> = {
  1: 'E1',
  2: 'Review 02',
  3: 'E4',
  4: 'Review 07',
  5: 'Review 08',
  6: 'E7',
  7: 'Review 14',
  8: 'E6',
  10: 'E8',
  11: 'E9',
  12: 'Review 16',
  13: 'Review 18',
  14: 'E10',
  15: 'E11',
  16: 'E12',
  17: 'E14',
}
const two = (n: number) => String(n).padStart(2, '0')
function scrollToId(id: string) {
  document
    .getElementById(id)
    ?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
      block: 'start',
    })
}

export default function Home() {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState<number | null>(null)
  const queryField = useRef<HTMLInputElement>(null)
  const needle = search.trim().toLowerCase()
  const rows = lectures.filter((l) =>
    [two(l.number), l.title, groups[l.group], l.file, l.idea, l.example, practice[l.number]]
      .join(' ')
      .toLowerCase()
      .includes(needle),
  )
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
            An interactive companion to computational geometry. Explore the lectures and step
            through the algorithms.
          </p>
          <div className="hero-actions">
            <button className="primary" onClick={() => scrollToId('lectures')}>
              Browse lectures <Icon name="book" size={16} />
            </button>
            <button className="plain" onClick={() => scrollToId('examples')}>
              Explore examples <Icon name="arrow" size={16} />
            </button>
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
            <h2 id="examples-title">Interactive examples</h2>
            <p>Change the input, follow each decision, and inspect the code.</p>
          </div>
          <span className="section-meta">3 examples</span>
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
            <p>Browse the 19 lectures by topic, in course order.</p>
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
        <div className="directory-grid">
          {groups.map((g, i) => {
            const matches = rows.filter((r) => r.group === i)
            if (!matches.length) return null
            return (
              <section key={g} className="directory-group" aria-labelledby={'group-' + i}>
                <h3 tabIndex={-1} id={'group-' + i}>
                  <GroupGlyph i={i} />
                  {g}
                </h3>
                <ul>
                  {matches.map((l) => (
                    <li key={l.number}>
                      <button
                        className="lecture-row"
                        aria-expanded={open === l.number}
                        aria-controls={'detail-' + l.number}
                        onClick={() => setOpen(open === l.number ? null : l.number)}
                      >
                        <span className="lecture-number">L{two(l.number)}</span>
                        <span>{l.title}</span>
                        <Icon name="chevron" size={16} />
                      </button>
                      {open === l.number && (
                        <div id={'detail-' + l.number} className="reading-detail">
                          <p>{l.idea}</p>
                          <span className="source-ref">Course note · {l.file}</span>
                          <div className="reading-links">
                            {l.example && (
                              <a href={'#/examples/' + l.example}>
                                Open example <Icon name="arrow" size={13} />
                              </a>
                            )}
                            {practice[l.number] && (
                              <a href={'#/exercises?q=' + encodeURIComponent(practice[l.number])}>
                                {practice[l.number]} exercise <Icon name="arrow" size={13} />
                              </a>
                            )}
                          </div>
                        </div>
                      )}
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
