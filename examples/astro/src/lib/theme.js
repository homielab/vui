// The theme is <html data-theme>; the script in <head> sets it before the first paint
const root = document.documentElement

const saved = () => {
  try {
    return localStorage.getItem('vui-theme')
  } catch {
    return null
  }
}

export const isDark = () => root.dataset.theme === 'dark'

export function toggleTheme() {
  const theme = isDark() ? 'light' : 'dark'
  root.dataset.theme = theme
  try {
    localStorage.setItem('vui-theme', theme)
  } catch {}
}

/** Calls back on every change of theme, and follows the system until the user picks one. Returns a function that stops it. */
export function watchTheme(callback) {
  const observer = new MutationObserver(() => callback(isDark()))
  observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  const system = matchMedia('(prefers-color-scheme: dark)')
  const follow = (event) => {
    if (!saved()) root.dataset.theme = event.matches ? 'dark' : 'light'
  }
  system.addEventListener('change', follow)
  return () => {
    observer.disconnect()
    system.removeEventListener('change', follow)
  }
}
