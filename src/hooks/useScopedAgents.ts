import { useMemo } from 'react'
import { useStore } from '@/state/store'
import { useAgents } from './useData'

/** Agents filtered by the global environment selector in the sidebar. */
export function useScopedAgents() {
  const all = useAgents()
  const env = useStore((s) => s.prefs.environment)
  return useMemo(() => (env === 'all' ? all : all.filter((a) => a.environments.includes(env))), [all, env])
}
