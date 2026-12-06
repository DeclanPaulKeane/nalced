// Normalized Declan domain model. Provider-specific payloads live in src/adapters and
// src/data/inventories.ts and are never mixed into these types.

export type ProviderId = 'aws-agentcore' | 'ms-foundry' | 'google-vertex' | 'kubernetes' | 'custom-a2a'
export type Environment = 'production' | 'staging' | 'development'
export type Health = 'healthy' | 'degraded' | 'down' | 'unknown'
export type ApprovalStatus = 'approved' | 'unreviewed' | 'deprecated' | 'rejected'
export type SecurityReview = 'passed' | 'pending' | 'required' | 'failed' | 'not-required'
export type DataClassification = 'public' | 'internal' | 'confidential' | 'restricted'
export type Protocol = 'a2a' | 'mcp' | 'native-http' | 'openai-compatible' | 'grpc'
export type AuthMechanism = 'oauth2' | 'oidc' | 'api-key' | 'mtls' | 'iam-sigv4' | 'none' | 'unspecified'
export type RegistrationMethod = 'agent-card' | 'manual' | 'cloud-connector' | 'ci-cd'

export interface Owner {
  team: string
  contact: string
  email: string
  slack?: string
}

export interface Skill {
  id: string
  name: string
  description: string
  tags: string[]
  examples: string[]
  inputModes: string[]
  outputModes: string[]
}

/** A2A Agent Card, protocol version 0.3.0. Only fields defined by the spec. */
export interface AgentCard {
  protocolVersion: string
  name: string
  description: string
  url: string
  preferredTransport?: 'JSONRPC' | 'GRPC' | 'HTTP+JSON'
  additionalInterfaces?: { url: string; transport: string }[]
  iconUrl?: string
  provider?: { organization: string; url: string }
  version: string
  documentationUrl?: string
  capabilities: {
    streaming?: boolean
    pushNotifications?: boolean
    stateTransitionHistory?: boolean
    extensions?: { uri: string; description?: string; required?: boolean; params?: Record<string, unknown> }[]
  }
  securitySchemes?: Record<string, Record<string, unknown>>
  security?: Record<string, string[]>[]
  defaultInputModes: string[]
  defaultOutputModes: string[]
  skills: {
    id: string
    name: string
    description: string
    tags: string[]
    examples?: string[]
    inputModes?: string[]
    outputModes?: string[]
  }[]
  supportsAuthenticatedExtendedCard?: boolean
}

export interface AgentAuth {
  mechanism: AuthMechanism
  scopes: string[]
  identityProvider: string
  notes?: string
}

export interface Governance {
  approval: ApprovalStatus
  classification: DataClassification
  securityReview: SecurityReview
  humanApproval: boolean
  humanApprovalNote?: string
  allowedEnvironments: Environment[]
  policies: { id: string; name: string; effect: 'allow' | 'require' | 'deny'; detail: string }[]
  evaluations: { name: string; score: number; threshold: number; ranAt: string }[]
}

export interface DependencyRef {
  /** id of an agent, MCP server or resource */
  target: string
  relation: 'delegates-to' | 'uses-tool' | 'calls-api' | 'inference' | 'reads-from' | 'routes-via'
  /** declared in the Agent Card / registration, or only seen in (simulated) traffic */
  source: 'declared' | 'observed' | 'both'
}

export interface AgentVersion {
  version: string
  releasedAt: string
  notes: string
}

export interface NativeInterface {
  kind: string
  identifier: string
  invocation: string
  note?: string
}

/** Declan-specific enterprise metadata. Kept apart from the native Agent Card. */
export interface DeclanMetadata {
  domain: string
  capabilities: string[]
  useCases: string[]
  deployment: { region: string; runtime: string; replicas?: string; lastDeployed: string }
  gateway: { status: 'managed' | 'discovered' | 'not-published'; managedEndpoint?: string; gatewayName?: string }
  tags: string[]
}

export interface Agent {
  id: string
  name: string
  description: string
  longDescription: string
  icon: string
  provider: ProviderId
  framework: string
  owner: Owner | null
  environment: Environment
  environments: Environment[]
  version: string
  versions: AgentVersion[]
  health: Health
  protocols: Protocol[]
  a2aCompatible: boolean
  endpoint: string
  /** the native (non-A2A) interface, kept separate from the A2A interface */
  nativeInterface: NativeInterface
  /** native A2A Agent Card; absent for agents that do not speak A2A */
  card: AgentCard | null
  skills: Skill[]
  auth: AgentAuth
  governance: Governance
  declan: DeclanMetadata
  dependencies: DependencyRef[]
  featured?: boolean
  createdAt: string
  updatedAt: string
  source: 'seed' | 'local'
  registeredVia?: RegistrationMethod
}

export interface McpTool { name: string; description: string; readOnly: boolean }
export interface McpServer {
  id: string
  name: string
  description: string
  endpoint: string
  transport: 'streamable-http' | 'sse' | 'stdio'
  provider: string
  owner: Owner | null
  tools: McpTool[]
  resources: { uri: string; name: string; mime: string }[]
  prompts: { name: string; description: string }[]
  auth: AgentAuth
  governance: { approval: ApprovalStatus; classification: DataClassification }
  health: Health
  environment: Environment
  icon: string
}

export type ResourceKind = 'api' | 'llm' | 'data' | 'gateway'
export interface Resource {
  id: string
  kind: ResourceKind
  name: string
  provider: string
  detail: string
  environment: Environment
}

export type AccessStatus = 'pending' | 'approved' | 'rejected'
export interface AccessRequest {
  id: string
  agentId: string
  requester: string
  requesterTeam: string
  useCase: string
  permissions: string[]
  environment: Environment
  status: AccessStatus
  createdAt: string
  decidedAt?: string
  decidedBy?: string
  decisionNote?: string
}

export interface ActivityEvent {
  id: string
  at: string
  actor: string
  kind: 'registration' | 'version' | 'ownership' | 'access' | 'config' | 'governance' | 'sync' | 'gateway'
  subjectId?: string
  subjectName?: string
  message: string
}

export interface DiscoveredRuntime {
  id: string
  name: string
  region: string
  status: 'READY' | 'CREATING' | 'FAILED'
  nativeProtocol: string
  a2aInterface: 'exposed' | 'not-exposed' | 'unknown'
  remoteEndpoint: boolean
  framework: string
  description: string
  skills: string[]
  tags: Record<string, string>
}

export interface SyncRecord { id: string; at: string; result: 'success' | 'partial' | 'failed'; discovered: number; imported: number; note: string }
export interface IntegrationState {
  id: string
  status: 'connected' | 'available' | 'error'
  account?: string
  region?: string
  lastSyncAt?: string
  discoveredCount: number
  history: SyncRecord[]
  config: Record<string, string>
}

export interface Notification { id: string; at: string; title: string; body: string; level: 'info' | 'warn' | 'bad'; href?: string }
