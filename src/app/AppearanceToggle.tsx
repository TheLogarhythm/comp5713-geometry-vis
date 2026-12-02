import { useSyncExternalStore } from 'react'

type Appearance = 'light' | 'dark'

declare global {
  interface Window {
    geometryAppearance: {
      getSnapshot(): Appearance
      subscribe(listener: () => void): () => void
      toggle(): void
    }
  }
}

export default function AppearanceToggle() {
  const { getSnapshot, subscribe, toggle } = window.geometryAppearance
  const theme = useSyncExternalStore(subscribe, getSnapshot)
  const dark = theme === 'dark'

  return (
    <button
      type="button"
      className="appearance-toggle"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggle}
    >
      <span className="appearance-sun" aria-hidden="true">
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="3.7" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </svg>
      </span>
      <span className="appearance-moon" aria-hidden="true">
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        >
          <path d="M20.5 14A8.7 8.7 0 0 1 10 3.5 8.7 8.7 0 1 0 20.5 14Z" />
        </svg>
      </span>
    </button>
  )
}
