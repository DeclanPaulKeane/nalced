import type { Agent, DependencyRef, McpServer, Resource } from '@/domain/types'
import { mcpServers } from '@/data/mcp'
import { resources } from '@/data/resources'

export type NodeKind = 'agent' | 'mcp' | 'api' | 'llm' | 'data' | 'gateway'
export interface GNode { id: string; kind: NodeKind; label: string; sub: string; provider?: string; environment?: string; agent?: Agent; mcp?: McpServer; resource?: Resource; x: number; y: number }
export interface GEdge { id: string; source: string; target: string; relation: DependencyRef['relation']; origin: DependencyRef['source'] }

export function buildGraph(agents: Agent[], subset?: Set<string>): { nodes: GNode[]; edges: GEdge[] } {
  const byId = new Map<string, Omit<GNode, 'x' | 'y'>>()
  agents.forEach((a) => byId.set(a.id, { id: a.id, kind: 'agent', label: a.name, sub: a.provider, provider: a.provider, environment: a.environment, agent: a }))
  mcpServers.forEach((m) => byId.set(m.id, { id: m.id, kind: 'mcp', label: m.name, sub: m.transport, provider: 'mcp', environment: m.environment, mcp: m }))
  resources.forEach((r) => byId.set(r.id, { id: r.id, kind: r.kind, label: r.name, sub: r.provider, provider: r.provider, environment: r.environment, resource: r }))
  const edges: GEdge[] = []
  agents.forEach((a) => a.dependencies.forEach((d) => { if (byId.has(d.target)) edges.push({ id: `${a.id}->${d.target}`, source: a.id, target: d.target, relation: d.relation, origin: d.source }) }))
  const used = new Set<string>()
  edges.forEach((e) => { used.add(e.source); used.add(e.target) })
  agents.forEach((a) => used.add(a.id))
  let ids = [...byId.keys()].filter((id) => used.has(id))
  if (subset) ids = ids.filter((id) => subset.has(id))
  const idset = new Set(ids)
  const fe = edges.filter((e) => idset.has(e.source) && idset.has(e.target))

  // Layering: agents by delegation depth, then tools, then models/data. Gateways sit first.
  const depth = new Map<string, number>()
  const agentIds = ids.filter((id) => byId.get(id)!.kind === 'agent')
  const deleg = fe.filter((e) => e.relation === 'delegates-to')
  agentIds.forEach((id) => depth.set(id, 0))
  for (let i = 0; i < agentIds.length; i++) deleg.forEach((e) => depth.set(e.target, Math.max(depth.get(e.target) ?? 0, (depth.get(e.source) ?? 0) + 1)))
  const maxD = Math.max(0, ...agentIds.map((id) => depth.get(id) ?? 0))
  const col = (id: string) => {
    const k = byId.get(id)!.kind
    if (k === 'gateway') return 0
    if (k === 'agent') return 1 + (depth.get(id) ?? 0)
    if (k === 'mcp' || k === 'api') return maxD + 2
    return maxD + 3
  }
  const counters = new Map<number, number>()
  const nodes: GNode[] = ids.map((id) => {
    const c = col(id)
    const row = counters.get(c) ?? 0
    counters.set(c, row + 1)
    return { ...byId.get(id)!, x: c * 290, y: row * 86 }
  })
  // vertically center columns
  const heights = new Map<number, number>()
  nodes.forEach((n) => heights.set(n.x, Math.max(heights.get(n.x) ?? 0, n.y)))
  const maxH = Math.max(0, ...heights.values())
  nodes.forEach((n) => { n.y += (maxH - (heights.get(n.x) ?? 0)) / 2 })
  return { nodes, edges: fe }
}

export function traverse(edges: GEdge[], start: string, dir: 'down' | 'up'): Set<string> {
  const seen = new Set<string>()
  const stack = [start]
  while (stack.length) {
    const cur = stack.pop()!
    edges.forEach((e) => {
      const next = dir === 'down' ? (e.source === cur ? e.target : null) : e.target === cur ? e.source : null
      if (next && !seen.has(next)) { seen.add(next); stack.push(next) }
    })
  }
  return seen
}
