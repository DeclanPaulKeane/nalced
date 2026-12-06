import type { Agent } from '@/domain/types'
import type { AgentFilters } from '@/services/types'
import { providerLabel, protocolLabel, authLabel, approvalLabel, healthLabel, envLabel } from './labels'

export const ownershipOf = (a: Agent) => (a.owner ? a.owner.team : 'Unowned')

export const facetDefs: { key: keyof AgentFilters; label: string; values: (a: Agent) => string[]; display: (v: string) => string }[] = [
  { key: 'provider', label: 'Cloud provider', values: (a) => [a.provider], display: (v) => providerLabel[v as keyof typeof providerLabel] ?? v },
  { key: 'framework', label: 'Framework', values: (a) => [a.framework], display: (v) => v },
  { key: 'protocol', label: 'Protocol', values: (a) => a.protocols, display: (v) => protocolLabel[v as keyof typeof protocolLabel] ?? v },
  { key: 'environment', label: 'Environment', values: (a) => a.environments, display: (v) => envLabel[v as keyof typeof envLabel] ?? v },
  { key: 'domain', label: 'Business domain', values: (a) => [a.declan.domain], display: (v) => v },
  { key: 'ownership', label: 'Ownership', values: (a) => [ownershipOf(a)], display: (v) => v },
  { key: 'approval', label: 'Approval status', values: (a) => [a.governance.approval], display: (v) => approvalLabel[v as keyof typeof approvalLabel] ?? v },
  { key: 'auth', label: 'Authentication', values: (a) => [a.auth.mechanism], display: (v) => authLabel[v as keyof typeof authLabel] ?? v },
  { key: 'health', label: 'Health', values: (a) => [a.health], display: (v) => healthLabel[v as keyof typeof healthLabel] ?? v },
  { key: 'capability', label: 'Capabilities', values: (a) => a.declan.capabilities, display: (v) => v },
]

export function applyFilters(agents: Agent[], f: AgentFilters): Agent[] {
  return agents.filter((a) => facetDefs.every((d) => f[d.key].length === 0 || d.values(a).some((v) => f[d.key].includes(v))))
}

export function facetCounts(agents: Agent[], key: keyof AgentFilters): [string, number][] {
  const def = facetDefs.find((d) => d.key === key)!
  const m = new Map<string, number>()
  agents.forEach((a) => def.values(a).forEach((v) => m.set(v, (m.get(v) ?? 0) + 1)))
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}
export const activeFilterCount = (f: AgentFilters) => Object.values(f).reduce((n, v) => n + v.length, 0)
