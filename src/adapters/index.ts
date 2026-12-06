import type { Agent, DiscoveredRuntime, ProviderId } from '@/domain/types'
import { buildCard, sk } from '@/data/helpers'
import { slugify } from '@/lib/utils'

// Provider adapters normalize provider-specific inventory into the Declan Agent model.
// Provider payloads (DiscoveredRuntime) are never stored on the normalized agent.

interface Adapter {
  provider: ProviderId
  native(r: DiscoveredRuntime): Agent['nativeInterface']
  endpoint(r: DiscoveredRuntime): string
}

const adapters: Record<string, Adapter> = {
  'aws-agentcore': {
    provider: 'aws-agentcore',
    native: (r) => ({ kind: 'AgentCore Runtime', identifier: `arn:aws:bedrock-agentcore:${r.region}:111122223333:runtime/${r.name}`, invocation: 'InvokeAgentRuntime (SigV4)', note: r.a2aInterface === 'exposed' ? 'A2A is served on the /a2a path of the same runtime.' : 'No A2A interface was reported for this runtime.' }),
    endpoint: (r) => `https://agents.example.com/aws/${r.name}/${r.a2aInterface === 'exposed' ? 'a2a' : 'invocations'}`,
  },
  'ms-foundry': {
    provider: 'ms-foundry',
    native: (r) => ({ kind: 'Foundry Agent Service', identifier: r.id, invocation: 'Threads and Runs API', note: r.a2aInterface === 'exposed' ? 'A2A facade available as a connected agent endpoint.' : 'Native Foundry interface only.' }),
    endpoint: (r) => `https://agents.example.com/foundry/${r.name}/${r.a2aInterface === 'exposed' ? 'a2a' : 'runs'}`,
  },
}

export function normalizeRuntime(providerId: 'aws-agentcore' | 'ms-foundry', r: DiscoveredRuntime, owner = 'Unassigned'): Agent {
  const ad = adapters[providerId]
  const now = new Date().toISOString()
  const name = r.name.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\bAgent$/, '').trim() + ' Agent'
  const skills = r.skills.map((s) => sk(s, s.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()), `Discovered skill ${s}.`, [], []))
  const a2a = r.a2aInterface === 'exposed'
  const endpoint = ad.endpoint(r)
  const auth = providerId === 'aws-agentcore' && !a2a ? { mechanism: 'iam-sigv4' as const, scopes: [], identityProvider: 'AWS IAM' } : { mechanism: 'oidc' as const, scopes: [], identityProvider: providerId === 'ms-foundry' ? 'Microsoft Entra ID' : 'Okta' }
  return {
    id: `${slugify(r.name)}-${Math.random().toString(36).slice(2, 5)}`, name, description: r.description, longDescription: r.description,
    icon: 'Bot', provider: ad.provider, framework: r.framework, owner: owner === 'Unassigned' ? null : { team: owner, contact: owner, email: '' },
    environment: r.tags.env === 'prod' ? 'production' : r.tags.env === 'stg' ? 'staging' : 'development', environments: ['development'],
    version: '0.1.0', versions: [{ version: '0.1.0', releasedAt: now, notes: 'Imported from cloud discovery' }],
    health: r.status === 'READY' ? 'healthy' : 'unknown', protocols: a2a ? ['a2a'] : ['native-http'], a2aCompatible: a2a, endpoint,
    nativeInterface: ad.native(r), card: a2a ? buildCard({ name, description: r.description, endpoint, version: '0.1.0', skills, auth }) : null,
    skills, auth,
    governance: { approval: 'unreviewed', classification: 'internal', securityReview: 'required', humanApproval: false, allowedEnvironments: ['development', 'staging'], policies: [], evaluations: [] },
    declan: { domain: 'Unclassified', capabilities: [], useCases: [], tags: Object.values(r.tags), deployment: { region: r.region, runtime: ad.native(r).kind, lastDeployed: now }, gateway: { status: 'not-published' } },
    dependencies: [], createdAt: now, updatedAt: now, source: 'local', registeredVia: 'cloud-connector',
  }
}
