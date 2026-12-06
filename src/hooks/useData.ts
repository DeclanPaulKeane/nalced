import { useMemo } from 'react'
import { useStore } from '@/state/store'
import { seedAgents } from '@/data/agents'
import type { Agent } from '@/domain/types'

/** All agents (seed + locally registered). Re-renders when local registrations change. */
export function useAgents(): Agent[] {
  const local = useStore((s) => s.localAgents)
  return useMemo(() => [...seedAgents, ...local], [local])
}
export function useAgent(id?: string): Agent | undefined {
  const agents = useAgents()
  return agents.find((a) => a.id === id)
}
