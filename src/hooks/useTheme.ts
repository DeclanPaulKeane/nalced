import { useCallback, useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'
const read = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(read)
  useEffect(() => {
    const on = () => setTheme(read())
    window.addEventListener('declan-theme', on)
    return () => window.removeEventListener('declan-theme', on)
  }, [])
  const set = useCallback((t: Theme) => {
    document.documentElement.classList.toggle('dark', t === 'dark')
    try { localStorage.setItem('declan.theme', t) } catch { /* ignore */ }
    window.dispatchEvent(new Event('declan-theme'))
  }, [])
  const toggle = useCallback(() => set(read() === 'dark' ? 'light' : 'dark'), [set])
  return { theme, set, toggle }
}
