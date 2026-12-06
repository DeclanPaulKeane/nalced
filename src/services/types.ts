import type { AccessRequest, Agent, DiscoveredRuntime, Environment, IntegrationState, McpServer, Resource } from '@/domain/types'
import type { SearchHit } from '@/lib/search'

export interface AgentFilters {
  provider: string[]; framework: string[]; protocol: string[]; environment: string[]; domain: string[]
  ownership: string[]; approval: string[]; auth: string[]; health: string[]; capability: string[]
}
export const emptyFilters = (): AgentFilters => ({ provider: [], framework: [], protocol: [], environment: [], domain: [], ownership: [], approval: [], auth: [], health: [], capability: [] })

export interface AgentRegistryService {
  list(): Agent[]
  get(id: string): Agent | undefined
  create(agent: Agent): Agent
  update(id: string, patch: Partial<Agent>): Agent | undefined
  remove(id: string): void
}
export interface AgentDiscoveryService {
  search(query: string, filters?: AgentFilters): SearchHit[]
}
export interface CloudConnectorService {
  list(): IntegrationState[]
  get(id: string): IntegrationState | undefined
  connect(id: string, info: { account: string; region?: string }): Promise<IntegrationState>
  disconnect(id: string): void
  discoverRuntimes(id: string): Promise<DiscoveredRuntime[]>
  importRuntimes(id: string, runtimes: DiscoveredRuntime[]): Agent[]
  sync(id: string): Promise<IntegrationState>
}
export interface InvocationEvent { type: 'status' | 'token' | 'artifact' | 'done'; state?: string; text?: string; artifact?: { name: string; mime: string; content: string }; tokens?: { input: number; output: number }; latencyMs?: number }
export interface AgentInvocationService {
  invoke(agent: Agent, prompt: string, opts: { skillId?: string; signal?: AbortSignal }): AsyncGenerator<InvocationEvent>
}
export interface McpRegistryService {
  list(): McpServer[]
  get(id: string): McpServer | undefined
  connectedAgents(id: string): Agent[]
}
export interface AccessManagementService {
  list(): AccessRequest[]
  create(r: Omit<AccessRequest, 'id' | 'status' | 'createdAt'>): AccessRequest
  decide(id: string, status: 'approved' | 'rejected', by: string, note?: string): void
}
export interface GatewayPlan { route: string; yaml: string }
export interface GatewayManagementService {
  preview(agent: Agent, opts: { rateLimit: number; auth: 'oauth2' | 'key-auth' | 'mtls'; acl: string[] }): GatewayPlan
  publish(agent: Agent, plan: GatewayPlan): Promise<{ steps: string[] }>
  status(agentId: string): { at: string; route: string } | undefined
}
export type ResourceList = Resource[]
export type EnvFilter = Environment | 'all'
