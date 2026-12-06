import type { Agent } from '@/domain/types'
import { providerLabel } from './labels'

// Simulated semantic search: keyword and synonym expansion with weighted field scoring.
// It does NOT use embeddings or a language model.

const STOP = new Set(['a', 'an', 'the', 'that', 'can', 'could', 'find', 'me', 'show', 'i', 'need', 'want', 'to', 'for', 'of', 'in', 'on', 'with', 'and', 'or', 'is', 'are', 'who', 'what', 'which', 'agent', 'agents', 'support', 'supports', 'help', 'helps', 'something', 'any', 'all', 'do', 'does', 'my', 'our', 'about', 'how'])
const SYN: Record<string, string[]> = {
  analyze: ['analysis', 'analytics', 'analyse', 'analyzing', 'variance', 'insights'],
  finance: ['financial', 'finances', 'budget', 'ledger', 'accounting', 'cash', 'fp&a'],
  forecast: ['forecasting', 'predict', 'projection', 'project', 'outlook'],
  revenue: ['bookings', 'arr', 'sales'],
  kubernetes: ['k8s', 'cluster', 'pods', 'container'],
  incident: ['incidents', 'outage', 'investigate', 'investigation', 'troubleshoot', 'rca', 'crashloop', 'alert'],
  customer: ['customers', 'client', 'account', 'accounts', 'crm'],
  record: ['records', 'lookup', 'search', 'data'],
  contract: ['contracts', 'legal', 'clause', 'agreement'],
  security: ['threat', 'soc', 'ioc', 'siem', 'secops'],
  employee: ['hr', 'people', 'benefits', 'leave', 'onboarding'],
  log: ['logs', 'logging', 'observability'],
  ticket: ['tickets', 'helpdesk', 'support', 'issue'],
}
const canon = new Map<string, string>()
for (const [k, vs] of Object.entries(SYN)) { canon.set(k, k); vs.forEach((v) => canon.set(v, k)) }

const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, (m, _a, off) => (off >= 4 ? '' : m))
export const tokenize = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9&\s-]/g, ' ').split(/\s+/).filter(Boolean).map((t) => t.replace(/^-+|-+$/g, '')).filter((t) => t && !STOP.has(t))
const norm = (t: string) => canon.get(t) ?? canon.get(stem(t)) ?? stem(t)

export interface SearchHit { agent: Agent; score: number; matched: string[]; explanation: string }

function fields(a: Agent): [string, string, number][] {
  return [
    ['name', a.name, 6],
    ['skills', a.skills.map((s) => s.name).join(' '), 5],
    ['capabilities', a.declan.capabilities.join(' '), 4],
    ['tags', a.declan.tags.join(' '), 4],
    ['domain', a.declan.domain, 3],
    ['description', a.description, 2.5],
    ['use cases', a.declan.useCases.join(' '), 2],
    ['skill descriptions', a.skills.map((s) => s.description + ' ' + s.tags.join(' ')).join(' '), 2],
    ['examples', a.skills.flatMap((s) => s.examples).join(' '), 1.5],
    ['details', a.longDescription + ' ' + a.framework + ' ' + providerLabel[a.provider] + ' ' + (a.owner?.team ?? ''), 1],
  ]
}

export function searchAgents(agents: Agent[], query: string): SearchHit[] {
  const q = query.trim()
  if (!q) return agents.map((agent) => ({ agent, score: 0, matched: [], explanation: '' }))
  const terms = [...new Set(tokenize(q).map(norm))]
  if (terms.length === 0) return agents.map((agent) => ({ agent, score: 0, matched: [], explanation: '' }))
  const hits: SearchHit[] = []
  for (const agent of agents) {
    let score = 0
    const matched = new Set<string>()
    const where = new Set<string>()
    const fs = fields(agent).map(([n, text, wt]) => [n, new Set(tokenize(text).map(norm)), text.toLowerCase(), wt] as const)
    for (const t of terms) {
      let best = 0
      for (const [n, set, raw, wt] of fs) {
        if (set.has(t)) { best = Math.max(best, wt); if (wt >= 2) where.add(n) }
        else if (raw.includes(t)) best = Math.max(best, wt * 0.5)
      }
      if (best > 0) { score += best; matched.add(t) }
    }
    const coverage = matched.size / terms.length
    if (matched.size === 0) continue
    score = score * (0.4 + 0.6 * coverage)
    if (agent.governance.approval === 'deprecated') score *= 0.6
    if (agent.health === 'down') score *= 0.8
    hits.push({ agent, score, matched: [...matched], explanation: `Matched ${[...where].slice(0, 3).join(', ') || 'details'}` })
  }
  return hits.sort((a, b) => b.score - a.score)
}
