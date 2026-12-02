import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useEffect, useState } from 'react'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './app/global.css'
import { Icon, Mark } from './app/Artwork'
import AppearanceToggle from './app/AppearanceToggle'
import Home from './app/Home'
import Exercises from './app/Exercises'
import './course/course.css'
import { exercises } from './app/catalog'
const ReviewPage = lazy(() => import('./review/ReviewPage'))
const Pages = lazy(() => import('./course/Pages'))

function readRoute() {
  const hash = window.location.hash
  const legacy = /^#\/lab\/(hull|kd-tree|delaunay)(\?.*)?$/.exec(hash)
  if (!legacy) return hash
  const canonical =
    '#/examples/' + (legacy[1] === 'hull' ? 'convex-hull' : legacy[1]) + (legacy[2] ?? '')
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
  const isMap = route === '/' || route === ''
  const isExercise = route === '/exercises'
  const reviewMatch = /^\/exercises\/review-(\d{2})$/.exec(route)
  const review = reviewMatch && exercises.find((e) => e.id === 'Review ' + reviewMatch[1])
  const courseRoute =
    route === '/examples' || route.startsWith('/examples/') || route.startsWith('/lectures/')
  const title = isMap
    ? 'Course map'
    : review
      ? review.id + ' · ' + review.title
      : isExercise
        ? 'Exercises'
        : courseRoute
          ? ''
          : 'Page not found'
  useEffect(() => {
    if (title) document.title = title + ' · Computational Geometry Vis'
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
            <a href="#/examples" aria-current={route.startsWith('/examples') ? 'page' : undefined}>
              <Icon name="layers" size={16} />
              Examples
            </a>
            <a href="#/exercises" aria-current={isExercise || review ? 'page' : undefined}>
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
      ) : courseRoute || review ? (
        <Suspense
          fallback={
            <main id="main" className="container view-loading">
              Opening course…
            </main>
          }
        >
          {review ? (
            <ReviewPage key={review.id} item={review} />
          ) : (
            <Pages route={route} hash={hash} />
          )}
        </Suspense>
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
