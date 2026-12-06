import type { ApprovalStatus, AuthMechanism, DataClassification, Environment, Health, Protocol, ProviderId, SecurityReview } from '@/domain/types'

export const providerLabel: Record<ProviderId, string> = {
  'aws-agentcore': 'AWS AgentCore', 'ms-foundry': 'Microsoft Foundry', 'google-vertex': 'Google Vertex AI', kubernetes: 'Kubernetes', 'custom-a2a': 'Custom A2A',
}
export const providerShort: Record<ProviderId, string> = { 'aws-agentcore': 'AWS', 'ms-foundry': 'Azure', 'google-vertex': 'GCP', kubernetes: 'K8s', 'custom-a2a': 'Custom' }
export const envLabel: Record<Environment, string> = { production: 'Production', staging: 'Staging', development: 'Development' }
export const healthLabel: Record<Health, string> = { healthy: 'Healthy', degraded: 'Degraded', down: 'Down', unknown: 'Unknown' }
export const approvalLabel: Record<ApprovalStatus, string> = { approved: 'Approved', unreviewed: 'Unreviewed', deprecated: 'Deprecated', rejected: 'Rejected' }
export const reviewLabel: Record<SecurityReview, string> = { passed: 'Passed', pending: 'In progress', required: 'Required', failed: 'Failed', 'not-required': 'Not required' }
export const classLabel: Record<DataClassification, string> = { public: 'Public', internal: 'Internal', confidential: 'Confidential', restricted: 'Restricted' }
export const protocolLabel: Record<Protocol, string> = { a2a: 'A2A', mcp: 'MCP', 'native-http': 'Native HTTP', 'openai-compatible': 'OpenAI-compatible', grpc: 'gRPC' }
export const authLabel: Record<AuthMechanism, string> = { oauth2: 'OAuth 2.0', oidc: 'OpenID Connect', 'api-key': 'API key', mtls: 'Mutual TLS', 'iam-sigv4': 'AWS IAM (SigV4)', none: 'None', unspecified: 'Not documented' }
export const kindLabel = { api: 'API', llm: 'LLM provider', data: 'Data source', gateway: 'Gateway', agent: 'Agent', mcp: 'MCP server' } as const
