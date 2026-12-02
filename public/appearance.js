// Run before the first paint, including when opening a example directly.
(() => {
  const key = 'comp5713-geometry-vis.appearance'
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  const listeners = new Set()
  const root = document.documentElement
  const chromeColor = document.querySelector('meta[name="theme-color"]')

  function readPreference() {
    try {
      const value = window.localStorage.getItem(key)
      return value === 'light' || value === 'dark' ? value : null
    } catch {
      return null
    }
  }

  let preference = readPreference()

  function apply() {
    const theme = preference ?? (system.matches ? 'dark' : 'light')
    if (root.dataset.theme === theme) return
    root.dataset.theme = theme
    chromeColor.content = theme === 'dark' ? '#111c22' : '#fbfaf6'
    listeners.forEach((listener) => listener())
  }

  apply()
  system.addEventListener('change', apply)
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
      preference = readPreference()
      apply()
    }
  })

  window.geometryAppearance = {
    getSnapshot: () => root.dataset.theme,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    toggle() {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark'
      try {
        window.localStorage.setItem(key, preference)
      } catch {
        // The in-memory preference still applies when storage is unavailable.
      }
      apply()
    },
  }
})()
