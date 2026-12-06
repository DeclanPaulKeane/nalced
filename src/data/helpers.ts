import type { Agent, AgentCard, AgentAuth, Skill } from '@/domain/types'

export const ago = (days: number, hours = 0) => new Date(Date.now() - days * 864e5 - hours * 36e5).toISOString()

export const sk = (id: string, name: string, description: string, tags: string[], examples: string[], io?: { in?: string[]; out?: string[] }): Skill => ({
  id, name, description, tags, examples,
  inputModes: io?.in ?? ['text/plain', 'application/json'],
  outputModes: io?.out ?? ['text/plain', 'application/json'],
})

export const A2A_PROTOCOL_VERSION = '0.3.0'

/** Build a spec-conformant A2A 0.3.0 Agent Card from the normalized agent. */
export function buildCard(a: Pick<Agent, 'name' | 'description' | 'endpoint' | 'version' | 'skills' | 'auth'> & { org?: string; streaming?: boolean; push?: boolean; extended?: boolean }): AgentCard {
  return {
    protocolVersion: A2A_PROTOCOL_VERSION,
    name: a.name,
    description: a.description,
    url: a.endpoint,
    preferredTransport: 'JSONRPC',
    provider: a.org ? { organization: a.org, url: 'https://example.com' } : undefined,
    version: a.version,
    documentationUrl: `${a.endpoint.replace(/\/a2a.*$/, '')}/docs`,
    capabilities: { streaming: a.streaming ?? true, pushNotifications: a.push ?? false, stateTransitionHistory: true },
    ...securityFor(a.auth),
    defaultInputModes: ['text/plain', 'application/json'],
    defaultOutputModes: ['text/plain', 'application/json'],
    skills: a.skills.map((s) => ({ id: s.id, name: s.name, description: s.description, tags: s.tags, examples: s.examples, inputModes: s.inputModes, outputModes: s.outputModes })),
    supportsAuthenticatedExtendedCard: a.extended ?? false,
  }
}

function securityFor(auth: AgentAuth): Pick<AgentCard, 'securitySchemes' | 'security'> {
  const scopes = Object.fromEntries(auth.scopes.map((s) => [s, s.replace(/[:.]/g, ' ')]))
  switch (auth.mechanism) {
    case 'oauth2':
      return {
        securitySchemes: { oauth2: { type: 'oauth2', flows: { clientCredentials: { tokenUrl: `https://${auth.identityProvider.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.example.com/oauth2/token`, scopes } } } },
        security: [{ oauth2: auth.scopes }],
      }
    case 'oidc':
      return {
        securitySchemes: { oidc: { type: 'openIdConnect', openIdConnectUrl: `https://${auth.identityProvider.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.example.com/.well-known/openid-configuration` } },
        security: [{ oidc: auth.scopes }],
      }
    case 'api-key':
      return { securitySchemes: { apiKey: { type: 'apiKey', in: 'header', name: 'X-API-Key' } }, security: [{ apiKey: [] }] }
    case 'mtls':
      return { securitySchemes: { mtls: { type: 'mutualTLS' } }, security: [{ mtls: [] }] }
    default:
      return {}
  }
}
