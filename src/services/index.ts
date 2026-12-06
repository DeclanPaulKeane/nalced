import type { AccessRequest, Agent, DiscoveredRuntime } from '@/domain/types'
import { seedAgents } from '@/data/agents'
import { mcpServers } from '@/data/mcp'
import { awsInventory, foundryInventory } from '@/data/seed'
import { normalizeRuntime } from '@/adapters'
import { applyFilters } from '@/lib/filters'
import { searchAgents } from '@/lib/search'
import { sleep, uid } from '@/lib/utils'
import { getState, logActivity, setState } from '@/state/store'
import type { AccessManagementService, AgentDiscoveryService, AgentInvocationService, AgentRegistryService, CloudConnectorService, GatewayManagementService, InvocationEvent, McpRegistryService } from './types'
import { emptyFilters } from './types'

// Every service below is a mock behind an interface. To go live, implement the interface
// with an API client and swap the object exported at the bottom of this file.

const allAgents = (): Agent[] => [...seedAgents, ...getState().localAgents]

export const agentRegistry: AgentRegistryService = {
  list: allAgents,
  get: (id) => allAgents().find((a) => a.id === id),
  create(agent) {
    setState((s) => ({ localAgents: [...s.localAgents, agent] }))
    logActivity({ actor: 'You', kind: 'registration', subjectId: agent.id, subjectName: agent.name, message: `Registered via ${agent.registeredVia ?? 'manual'}` })
    return agent
  },
  update(id, patch) {
    const cur = getState().localAgents.find((a) => a.id === id)
    if (!cur) return undefined
    const next = { ...cur, ...patch, updatedAt: new Date().toISOString() }
    setState((s) => ({ localAgents: s.localAgents.map((a) => (a.id === id ? next : a)) }))
    logActivity({ actor: 'You', kind: 'config', subjectId: id, subjectName: next.name, message: 'Updated registration' })
    return next
  },
  remove(id) {
    const cur = getState().localAgents.find((a) => a.id === id)
    if (!cur) return
    setState((s) => ({ localAgents: s.localAgents.filter((a) => a.id !== id), accessRequests: s.accessRequests.filter((r) => r.agentId !== id) }))
    logActivity({ actor: 'You', kind: 'registration', message: `Deleted agent ${cur.name}` })
  },
}

export const agentDiscovery: AgentDiscoveryService = {
  search: (q, f = emptyFilters()) => searchAgents(applyFilters(allAgents(), f), q),
}

export const mcpRegistry: McpRegistryService = {
  list: () => mcpServers,
  get: (id) => mcpServers.find((m) => m.id === id),
  connectedAgents: (id) => allAgents().filter((a) => a.dependencies.some((d) => d.target === id)),
}

export const accessManagement: AccessManagementService = {
  list: () => getState().accessRequests,
  create(r) {
    const req: AccessRequest = { ...r, id: uid('ar'), status: 'pending', createdAt: new Date().toISOString() }
    setState((s) => ({ accessRequests: [req, ...s.accessRequests] }))
    const agent = agentRegistry.get(r.agentId)
    logActivity({ actor: r.requester, kind: 'access', subjectId: r.agentId, subjectName: agent?.name, message: `Requested access (${r.permissions.join(', ') || 'default'})` })
    return req
  },
  decide(id, status, by, note) {
    const req = getState().accessRequests.find((r) => r.id === id)
    setState((s) => ({ accessRequests: s.accessRequests.map((r) => (r.id === id ? { ...r, status, decidedAt: new Date().toISOString(), decidedBy: by, decisionNote: note } : r)) }))
    if (req) logActivity({ actor: by, kind: 'access', subjectId: req.agentId, subjectName: agentRegistry.get(req.agentId)?.name, message: `${status === 'approved' ? 'Approved' : 'Rejected'} access request from ${req.requester}` })
  },
}

const inventories: Record<string, DiscoveredRuntime[]> = { 'aws-agentcore': awsInventory, 'ms-foundry': foundryInventory }
export const cloudConnectors: CloudConnectorService = {
  list: () => getState().integrations,
  get: (id) => getState().integrations.find((i) => i.id === id),
  async connect(id, info) {
    await sleep(900)
    const cur = getState().integrations.find((i) => i.id === id)!
    const next = { ...cur, status: 'connected' as const, account: info.account, region: info.region, lastSyncAt: new Date().toISOString() }
    setState((s) => ({ integrations: s.integrations.map((i) => (i.id === id ? next : i)) }))
    logActivity({ actor: 'You', kind: 'sync', message: `Connected ${id} (${info.account}) using a simulated read-only role` })
    return next
  },
  disconnect(id) {
    setState((s) => ({ integrations: s.integrations.map((i) => (i.id === id ? { ...i, status: 'available' as const, account: undefined, lastSyncAt: undefined } : i)) }))
    logActivity({ actor: 'You', kind: 'sync', message: `Disconnected ${id}` })
  },
  async discoverRuntimes(id) { await sleep(1100); return inventories[id] ?? [] },
  importRuntimes(id, runtimes) {
    const provider = id as 'aws-agentcore' | 'ms-foundry'
    const agents = runtimes.map((r) => normalizeRuntime(provider, r))
    setState((s) => ({
      localAgents: [...s.localAgents, ...agents],
      integrations: s.integrations.map((i) => i.id === id ? { ...i, discoveredCount: i.discoveredCount + agents.length, lastSyncAt: new Date().toISOString(), history: [{ id: uid('s'), at: new Date().toISOString(), result: 'success' as const, discovered: runtimes.length, imported: agents.length, note: 'Imported from the connection wizard' }, ...i.history] } : i),
    }))
    agents.forEach((a) => logActivity({ actor: 'You', kind: 'registration', subjectId: a.id, subjectName: a.name, message: `Registered via cloud connector (${id})` }))
    return agents
  },
  async sync(id) {
    await sleep(1200)
    const cur = getState().integrations.find((i) => i.id === id)!
    const rec = { id: uid('s'), at: new Date().toISOString(), result: 'success' as const, discovered: cur.discoveredCount, imported: 0, note: 'No changes (simulated)' }
    const next = { ...cur, lastSyncAt: rec.at, history: [rec, ...cur.history] }
    setState((s) => ({ integrations: s.integrations.map((i) => (i.id === id ? next : i)) }))
    logActivity({ actor: 'System', kind: 'sync', message: `Manual sync of ${id} completed (simulated)` })
    return next
  },
}

function craft(agent: Agent, prompt: string, skillId?: string): { text: string; artifact?: { name: string; mime: string; content: string } } {
  const skill = agent.skills.find((s) => s.id === skillId) ?? agent.skills[0]
  const short = prompt.length > 90 ? prompt.slice(0, 87) + '...' : prompt
  const deps = agent.dependencies.filter((d) => d.target.startsWith('mcp-') || d.target.startsWith('api-')).slice(0, 2).map((d) => d.target)
  const text = `I used the "${skill.name}" skill for: "${short}"\n\n` +
    `1. Parsed the request and checked access policy (${agent.governance.classification} data).\n` +
    `2. Called ${deps.length ? deps.join(' and ') : 'internal tools'} to gather context.\n` +
    `3. Drafted the answer below.\n\n` +
    `This is a simulated response generated by Declan for demonstration. ${agent.name} was not contacted, and the figures and names in this reply are placeholders.`
  const artifact = { name: `${skill.id}-result.json`, mime: 'application/json', content: JSON.stringify({ skill: skill.id, status: 'completed', summary: `Simulated output for "${short}"`, simulated: true }, null, 2) }
  return { text, artifact }
}

export const agentInvocation: AgentInvocationService = {
  async *invoke(agent, prompt, { skillId, signal }) {
    const t0 = performance.now()
    const gate = async (ms: number) => { await sleep(ms); if (signal?.aborted) throw new DOMException('aborted', 'AbortError') }
    yield { type: 'status', state: 'submitted' }
    await gate(250 + Math.random() * 200)
    yield { type: 'status', state: 'working' }
    await gate(500 + Math.random() * 500)
    const { text, artifact } = craft(agent, prompt, skillId)
    for (const word of text.split(/(\s+)/)) {
      if (!word) continue
      yield { type: 'token', text: word }
      await gate(word.trim() ? 18 + Math.random() * 22 : 0)
    }
    if (artifact) yield { type: 'artifact', artifact }
    yield { type: 'status', state: 'completed' }
    yield { type: 'done', latencyMs: Math.round(performance.now() - t0 + 40), tokens: { input: Math.round(prompt.length / 3.6) + 180, output: Math.round(text.length / 3.8) } }
  },
}

export const gatewayManagement: GatewayManagementService = {
  preview(agent, o) {
    const slug = agent.id
    const plugins = [
      o.auth === 'oauth2' ? `      - name: openid-connect\n        config:\n          issuer: https://login.example.com/.well-known/openid-configuration\n          scopes_required: [${agent.auth.scopes.join(', ') || 'agents.invoke'}]` : o.auth === 'key-auth' ? '      - name: key-auth\n        config:\n          key_names: [X-API-Key]' : '      - name: mtls-auth\n        config:\n          ca_certificates: [internal-ca]',
      `      - name: rate-limiting\n        config:\n          minute: ${o.rateLimit}\n          policy: local`,
      `      - name: acl\n        config:\n          allow: [${o.acl.join(', ') || 'agents-consumers'}]`,
    ].join('\n')
    const yaml = `_format_version: "3.0"\nservices:\n  - name: ${slug}\n    url: ${agent.endpoint}\n    protocol: https\n    routes:\n      - name: ${slug}-a2a\n        paths: [/agents/${slug}]\n        strip_path: true\n        methods: [POST, GET]\n    plugins:\n${plugins}\n`
    return { route: `https://gateway.example.com/agents/${slug}`, yaml }
  },
  async publish(agent, plan) {
    const steps = ['Validated declarative configuration', 'Computed diff against Kong Gateway · prod-eu', 'Applied service, route and 3 plugins (simulated)', 'Verified route health check']
    await sleep(1400)
    setState((s) => ({ gatewayPublications: { ...s.gatewayPublications, [agent.id]: { at: new Date().toISOString(), route: plan.route } } }))
    logActivity({ actor: 'You', kind: 'gateway', subjectId: agent.id, subjectName: agent.name, message: 'Published to gateway (simulated; no gateway was changed)' })
    return { steps }
  },
  status: (id) => getState().gatewayPublications[id],
}

export type { InvocationEvent }
