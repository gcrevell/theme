export type Theme = 'auto' | 'light' | 'dark'

export function currentTheme(): Theme {
  const theme = document.documentElement.dataset.theme
  return theme === 'light' || theme === 'dark' ? theme : 'auto'
}

export function applyTheme(theme: Theme, storageKey: string) {
  const explicit = theme === 'light' || theme === 'dark'
  if (explicit) document.documentElement.dataset.theme = theme
  else delete document.documentElement.dataset.theme
  try {
    if (explicit) localStorage.setItem(storageKey, theme)
    else localStorage.removeItem(storageKey)
  } catch {}
}
