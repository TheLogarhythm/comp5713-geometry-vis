import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './app/global.css'
import { Icon, Mark } from './app/Artwork'
import AppearanceToggle from './app/AppearanceToggle'
import { examples } from './app/catalog'
import Home from './app/Home'
import Exercises from './app/Exercises'
import Hull from './topics/hull'
import KDTree from './topics/kd-tree'
import Delaunay from './topics/delaunay'

function readRoute() {
  const hash = window.location.hash
  const legacy = /^#\/lab\/(hull|kd-tree|delaunay)(\?.*)?$/.exec(hash)
  if (!legacy) return hash
  const canonical = '#/examples/' + (legacy[1] === 'hull' ? 'convex-hull' : legacy[1]) + (legacy[2] ?? '')
  window.history.replaceState(window.history.state, '', canonical)
  return canonical
}

function App() {
  const [hash, setHash] = useState(readRoute)
  useEffect(() => {
    const sync = () => setHash(readRoute())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const route = (hash.split('?')[0] || '#/').slice(1)
  const id = route.startsWith('/examples/') ? route.slice('/examples/'.length) : undefined
  const active = examples.find((l) => l.id === id)
  const isMap = route === '/' || route === ''
  const isExercise = route === '/exercises'
  const title = isMap ? 'Course map' : isExercise ? 'Exercises' : active?.title || 'Page not found'
  useEffect(() => {
    document.title = title + ' · Computational Geometry Vis'
    window.scrollTo(0, 0)
  }, [route, title])
  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          const main = document.getElementById('main')
          main?.setAttribute('tabindex', '-1')
          main?.focus()
        }}
      >
        Skip to content
      </a>
      <header className="topbar">
        <div className="container topbar-inner">
          <a className="brand" href="#/" aria-label="Computational Geometry Vis home">
            <Mark />
            <span>
              Computational Geometry <em>Vis</em>
            </span>
          </a>
          <nav className="top-nav" aria-label="Primary">
            <a href="#/" aria-current={isMap ? 'page' : undefined}>
              <Icon name="map" size={16} />
              Course map
            </a>
            <a href="#/exercises" aria-current={isExercise ? 'page' : undefined}>
              <Icon name="book" size={16} />
              Exercises
            </a>
          </nav>
          <AppearanceToggle />
        </div>
      </header>
      {isMap ? (
        <Home />
      ) : isExercise ? (
        <Exercises />
      ) : active ? (
        <main id="main" key={hash}>
          {id === 'convex-hull' ? <Hull /> : id === 'kd-tree' ? <KDTree /> : <Delaunay />}
          <div className="container example-related">
            <span>Related exercises</span>
            {(id === 'convex-hull' ? ['E1'] : id === 'kd-tree' ? ['Review 07'] : ['E9', 'Review 16']).map(
              (q) => (
                <a key={q} href={'#/exercises?q=' + encodeURIComponent(q)}>
                  {q} <Icon name="arrow" size={14} />
                </a>
              ),
            )}
          </div>
        </main>
      ) : (
        <main id="main" className="container empty">
          <h1>Page not found</h1>
          <a href="#/">Return to course map</a>
        </main>
      )}
      <footer className="footer">
        <div className="container">
          <span>
            Computational Geometry <em>Vis</em>
          </span>
          <span>HKUST · COMP5713</span>
        </div>
      </footer>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
