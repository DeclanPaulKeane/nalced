import type { Agent, AgentCard } from '@/domain/types'

export const A2A_VERSION = '0.3.0'
export const A2A_SPEC_URL = 'https://a2a-protocol.org/v0.3.0/specification/'

const TOP_LEVEL = new Set(['protocolVersion', 'name', 'description', 'url', 'preferredTransport', 'additionalInterfaces', 'iconUrl', 'provider', 'version', 'documentationUrl', 'capabilities', 'securitySchemes', 'security', 'defaultInputModes', 'defaultOutputModes', 'skills', 'supportsAuthenticatedExtendedCard', 'signatures'])
const SKILL_KEYS = new Set(['id', 'name', 'description', 'tags', 'examples', 'inputModes', 'outputModes', 'security'])

export interface ValidationIssue { path: string; message: string }
export interface ValidationResult { valid: boolean; errors: ValidationIssue[]; warnings: ValidationIssue[] }

const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')

/** Validates against the A2A v0.3.0 AgentCard object. This is a structural check, not a certification. */
export function validateAgentCard(input: unknown): ValidationResult {
  const errors: ValidationIssue[] = []
  const warnings: ValidationIssue[] = []
  const e = (path: string, message: string) => errors.push({ path, message })
  const w = (path: string, message: string) => warnings.push({ path, message })
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    e('$', 'Agent Card must be a JSON object.')
    return { valid: false, errors, warnings }
  }
  const c = input as Record<string, unknown>
  for (const k of ['name', 'description', 'url', 'version']) if (!isStr(c[k])) e(k, `"${k}" is required and must be a non-empty string.`)
  if (!isStr(c.protocolVersion)) e('protocolVersion', '"protocolVersion" is required (this validator targets 0.3.0).')
  else if (c.protocolVersion !== A2A_VERSION) w('protocolVersion', `Card declares ${c.protocolVersion}; Declan validates against ${A2A_VERSION}.`)
  if (isStr(c.url) && !/^https?:\/\//.test(c.url as string)) e('url', '"url" must be an absolute http(s) URL.')
  else if (isStr(c.url) && (c.url as string).startsWith('http://') && !/localhost|127\.0\.0\.1/.test(c.url as string)) w('url', 'Production agents should use HTTPS.')
  if (!c.capabilities || typeof c.capabilities !== 'object' || Array.isArray(c.capabilities)) e('capabilities', '"capabilities" is required and must be an object.')
  if (!isStrArr(c.defaultInputModes) || (c.defaultInputModes as string[]).length === 0) e('defaultInputModes', '"defaultInputModes" is required: an array of media types.')
  if (!isStrArr(c.defaultOutputModes) || (c.defaultOutputModes as string[]).length === 0) e('defaultOutputModes', '"defaultOutputModes" is required: an array of media types.')
  if (!Array.isArray(c.skills)) e('skills', '"skills" is required and must be an array.')
  else {
    if (c.skills.length === 0) w('skills', 'Agent declares no skills; it will be hard to discover.')
    const ids = new Set<string>()
    c.skills.forEach((s, i) => {
      const p = `skills[${i}]`
      if (!s || typeof s !== 'object') return e(p, 'Skill must be an object.')
      const sk = s as Record<string, unknown>
      for (const k of ['id', 'name', 'description']) if (!isStr(sk[k])) e(`${p}.${k}`, `Skill "${k}" is required.`)
      if (!isStrArr(sk.tags)) e(`${p}.tags`, 'Skill "tags" is required: an array of strings.')
      if (isStr(sk.id)) {
        if (ids.has(sk.id as string)) e(`${p}.id`, `Duplicate skill id "${sk.id}".`)
        ids.add(sk.id as string)
      }
      for (const k of Object.keys(sk)) if (!SKILL_KEYS.has(k)) w(`${p}.${k}`, `"${k}" is not a field of AgentSkill in ${A2A_VERSION}.`)
    })
  }
  for (const k of Object.keys(c)) {
    if (TOP_LEVEL.has(k)) continue
    if (k === 'supportedInterfaces') w(k, '"supportedInterfaces" is not in 0.3.0. Use "url", "preferredTransport" and "additionalInterfaces".')
    else w(k, `"${k}" is not an AgentCard field in ${A2A_VERSION}. Keep enterprise metadata in Declan metadata, not in the card.`)
  }
  if (c.securitySchemes && typeof c.securitySchemes === 'object' && Array.isArray(c.security)) {
    const defined = new Set(Object.keys(c.securitySchemes as object))
    ;(c.security as Record<string, unknown>[]).forEach((req, i) => Object.keys(req).forEach((n) => { if (!defined.has(n)) e(`security[${i}]`, `Requirement "${n}" is not defined in securitySchemes.`) }))
  }
  if (!c.securitySchemes) w('securitySchemes', 'No security schemes declared; callers cannot tell how to authenticate.')
  if (!c.preferredTransport) w('preferredTransport', 'Not set; the spec default is JSONRPC.')
  return { valid: errors.length === 0, errors, warnings }
}

/** Generate an illustrative A2A wrapper card for an agent that has no native card. Clearly not published by the agent. */
export function draftCardFor(a: Agent): AgentCard {
  return {
    protocolVersion: A2A_VERSION,
    name: a.name,
    description: a.description,
    url: `https://gateway.example.com/a2a/${a.id}`,
    preferredTransport: 'JSONRPC',
    version: a.version,
    capabilities: { streaming: false, pushNotifications: false },
    securitySchemes: { oauth2: { type: 'oauth2', flows: { clientCredentials: { tokenUrl: 'https://login.example.com/oauth2/token', scopes: {} } } } },
    security: [{ oauth2: [] }],
    defaultInputModes: ['text/plain'],
    defaultOutputModes: ['text/plain'],
    skills: a.skills.map((s) => ({ id: s.id, name: s.name, description: s.description, tags: s.tags, examples: s.examples })),
  }
}

export const exampleCard = (): AgentCard => ({
  protocolVersion: A2A_VERSION,
  name: 'Expense Policy Agent',
  description: 'Answers questions about expense policy and checks claims against it.',
  url: 'https://agents.example.com/expense-policy/a2a',
  preferredTransport: 'JSONRPC',
  version: '1.0.0',
  provider: { organization: 'Finance Operations', url: 'https://example.com' },
  capabilities: { streaming: true, pushNotifications: false },
  securitySchemes: { oauth2: { type: 'oauth2', flows: { clientCredentials: { tokenUrl: 'https://login.example.com/oauth2/token', scopes: { 'expense.read': 'Read expense policy' } } } } },
  security: [{ oauth2: ['expense.read'] }],
  defaultInputModes: ['text/plain'],
  defaultOutputModes: ['text/plain', 'application/json'],
  skills: [
    { id: 'check-claim', name: 'Check claim', description: 'Check an expense claim against policy and explain any issues.', tags: ['expenses', 'policy'], examples: ['Is a 140 EUR client dinner in Berlin within policy?'] },
    { id: 'policy-qa', name: 'Policy Q&A', description: 'Answer questions about travel and expense policy.', tags: ['policy', 'qa'], examples: ['What is the per diem for Singapore?'] },
  ],
})
