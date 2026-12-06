import type { AccessRequest, ActivityEvent, IntegrationState, Notification, DiscoveredRuntime } from '@/domain/types'
import { ago } from './helpers'

export const seedAccessRequests: AccessRequest[] = [
  { id: 'ar-1001', agentId: 'financial-analysis', requester: 'Priya Nair', requesterTeam: 'Developer Platform', useCase: 'Embed variance explanations in the internal finance portal.', permissions: ['finance.read'], environment: 'production', status: 'pending', createdAt: ago(1, 3) },
  { id: 'ar-1002', agentId: 'security-investigation', requester: 'Tomás Herrera', requesterTeam: 'Platform Engineering', useCase: 'Enrich paging alerts with IOC context before escalation.', permissions: ['secops.read'], environment: 'production', status: 'pending', createdAt: ago(2, 6) },
  { id: 'ar-1003', agentId: 'contract-review', requester: 'Sofia Marin', requesterTeam: 'Revenue Operations', useCase: 'Check renewal order forms against the discount playbook.', permissions: ['legal.read'], environment: 'production', status: 'pending', createdAt: ago(3) },
  { id: 'ar-1004', agentId: 'sales-intelligence', requester: 'Rahul Mehta', requesterTeam: 'AI Platform', useCase: 'Let the enterprise orchestrator request account briefs.', permissions: ['sales.read'], environment: 'production', status: 'approved', createdAt: ago(9), decidedAt: ago(8), decidedBy: 'Dana Whitfield', decisionNote: 'Approved for service identity only.' },
  { id: 'ar-1005', agentId: 'infra-ops', requester: 'Elena Rossi', requesterTeam: 'Data Platform', useCase: 'Ask for pipeline-host incident summaries.', permissions: ['ops.investigate'], environment: 'staging', status: 'approved', createdAt: ago(14), decidedAt: ago(13), decidedBy: 'Tomás Herrera' },
  { id: 'ar-1006', agentId: 'employee-hr', requester: 'Jonas Berg', requesterTeam: 'Product Analytics', useCase: 'Bulk export of employee leave balances for analysis.', permissions: ['https://www.googleapis.com/auth/cloud-platform'], environment: 'production', status: 'rejected', createdAt: ago(20), decidedAt: ago(19), decidedBy: 'Grace Kim', decisionNote: 'Bulk personal data export is out of scope for this agent.' },
]

export const seedActivity: ActivityEvent[] = [
  { id: 'ev-1', at: ago(0, 2), actor: 'Dana Whitfield', kind: 'version', subjectId: 'financial-analysis', subjectName: 'Financial Analysis Agent', message: 'Published version 2.4.1' },
  { id: 'ev-2', at: ago(0, 5), actor: 'System', kind: 'sync', message: 'AWS Bedrock AgentCore sync completed: 3 runtimes discovered, 1 new' },
  { id: 'ev-3', at: ago(0, 9), actor: 'Security scanner', kind: 'governance', subjectId: 'enterprise-research', subjectName: 'Enterprise Research Agent', message: 'Flagged: no owner on record' },
  { id: 'ev-4', at: ago(1), actor: 'Laura Chen', kind: 'registration', subjectId: 'procurement', subjectName: 'Procurement Agent', message: 'Registered via cloud connector (AWS Bedrock AgentCore)' },
  { id: 'ev-5', at: ago(1, 4), actor: 'Priya Nair', kind: 'access', subjectId: 'financial-analysis', subjectName: 'Financial Analysis Agent', message: 'Requested access (finance.read)' },
  { id: 'ev-6', at: ago(2), actor: 'Marcus Webb', kind: 'config', subjectId: 'sales-intelligence', subjectName: 'Sales Intelligence Agent', message: 'Updated CRM retry policy' },
  { id: 'ev-7', at: ago(2, 6), actor: 'Tomás Herrera', kind: 'access', subjectId: 'security-investigation', subjectName: 'Security Investigation Agent', message: 'Requested access (secops.read)' },
  { id: 'ev-8', at: ago(3), actor: 'Hannah Lee', kind: 'version', subjectId: 'it-helpdesk', subjectName: 'IT Helpdesk Agent', message: 'Published version 4.0.1' },
  { id: 'ev-9', at: ago(3, 3), actor: 'Gateway sync', kind: 'gateway', subjectId: 'infra-ops', subjectName: 'Infrastructure Operations Agent', message: 'Gateway route verified on Kong Gateway · prod-eu' },
  { id: 'ev-10', at: ago(4), actor: 'Noah Fischer', kind: 'governance', subjectId: 'compliance-review', subjectName: 'Compliance Review Agent', message: 'Security review passed' },
  { id: 'ev-11', at: ago(5), actor: 'Jonas Berg', kind: 'registration', subjectId: 'product-analytics', subjectName: 'Product Analytics Agent', message: 'Registered via CI/CD pipeline' },
  { id: 'ev-12', at: ago(6), actor: 'Dana Whitfield', kind: 'governance', subjectId: 'legacy-reporting', subjectName: 'Legacy Reporting Bot', message: 'Marked deprecated; retirement planned' },
  { id: 'ev-13', at: ago(7), actor: 'Sofia Marin', kind: 'version', subjectId: 'revenue-forecasting', subjectName: 'Revenue Forecasting Agent', message: 'Published version 1.6.0' },
  { id: 'ev-14', at: ago(8), actor: 'Grace Kim', kind: 'access', subjectId: 'employee-hr', subjectName: 'Employee HR Agent', message: 'Rejected access request from Product Analytics' },
  { id: 'ev-15', at: ago(10), actor: 'Rahul Mehta', kind: 'ownership', subjectId: 'enterprise-orchestrator', subjectName: 'Enterprise Orchestrator', message: 'Ownership transferred to AI Platform' },
  { id: 'ev-16', at: ago(12), actor: 'Tomás Herrera', kind: 'config', subjectId: 'infra-ops', subjectName: 'Infrastructure Operations Agent', message: 'Namespace allow list updated' },
]

export const seedNotifications: Notification[] = [
  { id: 'n-1', at: ago(0, 1), title: 'Revenue Forecasting Agent is degraded', body: 'p95 latency is 4x baseline.', level: 'warn', href: '/agents/revenue-forecasting' },
  { id: 'n-2', at: ago(0, 4), title: '3 access requests need review', body: 'Oldest request is 3 days old.', level: 'info', href: '/access' },
  { id: 'n-3', at: ago(1), title: 'Enterprise Research Agent has no owner', body: 'Assign an owner to keep it discoverable.', level: 'bad', href: '/governance' },
]

export const seedIntegrations: IntegrationState[] = [
  { id: 'aws-agentcore', status: 'connected', account: '1111-2222-3333 (prod-agents)', region: 'us-east-1', lastSyncAt: ago(0, 5), discoveredCount: 4, config: { 'Account alias': 'prod-agents', Region: 'us-east-1', 'Role (read-only)': 'DeclanDiscoveryReadOnly', 'Sync interval': '30 minutes' },
    history: [{ id: 's1', at: ago(0, 5), result: 'success', discovered: 4, imported: 3, note: '1 new runtime found' }, { id: 's2', at: ago(1, 5), result: 'success', discovered: 3, imported: 3, note: 'No changes' }, { id: 's3', at: ago(2, 5), result: 'partial', discovered: 3, imported: 2, note: 'One runtime had no A2A interface' }] },
  { id: 'ms-foundry', status: 'connected', account: 'contoso-prod (subscription)', region: 'westeurope', lastSyncAt: ago(0, 7), discoveredCount: 4, config: { Subscription: 'contoso-prod', Project: 'agents-prod', 'Identity (read-only)': 'declan-discovery (Reader)', 'Sync interval': '30 minutes' },
    history: [{ id: 's1', at: ago(0, 7), result: 'success', discovered: 4, imported: 4, note: 'No changes' }, { id: 's2', at: ago(1, 7), result: 'success', discovered: 4, imported: 4, note: 'Version bump on Customer Support Agent' }] },
  { id: 'google-vertex', status: 'connected', account: 'revops-prod (project)', region: 'us-central1', lastSyncAt: ago(0, 11), discoveredCount: 2, config: { Project: 'revops-prod', Location: 'us-central1', 'Service account': 'declan-discovery@revops-prod', 'Sync interval': '60 minutes' },
    history: [{ id: 's1', at: ago(0, 11), result: 'success', discovered: 2, imported: 2, note: 'No changes' }, { id: 's2', at: ago(2, 11), result: 'failed', discovered: 0, imported: 0, note: 'Quota exceeded on aiplatform.googleapis.com; retried' }] },
  { id: 'kubernetes', status: 'connected', account: 'prod-eu, stg-eu (clusters)', region: 'eu-west-1', lastSyncAt: ago(0, 1), discoveredCount: 3, config: { Clusters: 'prod-eu, stg-eu', 'Discovery label': 'agents.example.com/register=true', 'Service account': 'declan-reader (view)', 'Sync interval': '10 minutes' },
    history: [{ id: 's1', at: ago(0, 1), result: 'success', discovered: 3, imported: 3, note: 'No changes' }] },
  { id: 'github', status: 'connected', account: 'example-org', lastSyncAt: ago(0, 3), discoveredCount: 2, config: { Organization: 'example-org', 'Card path': '.well-known/agent-card.json', 'Registration trigger': 'On push to main', 'Sync interval': 'Webhook' },
    history: [{ id: 's1', at: ago(0, 3), result: 'success', discovered: 2, imported: 2, note: 'Cards validated against A2A 0.3.0' }] },
  { id: 'custom-a2a', status: 'connected', account: '2 endpoints', lastSyncAt: ago(0, 6), discoveredCount: 2, config: { Endpoints: 'research.internal.example.com, product-analytics.internal.example.com', 'Card path': '/.well-known/agent-card.json' },
    history: [{ id: 's1', at: ago(0, 6), result: 'success', discovered: 2, imported: 2, note: 'Fetched 2 cards' }] },
  { id: 'kong-gateway', status: 'connected', account: 'Kong Gateway · prod-eu', region: 'eu-west-1', lastSyncAt: ago(0, 2), discoveredCount: 8, config: { 'Admin API': 'https://kong-admin.example.com (read-only)', Workspace: 'agents', 'Sync interval': '5 minutes' },
    history: [{ id: 's1', at: ago(0, 2), result: 'success', discovered: 8, imported: 8, note: '8 routes mapped to agents' }] },
  { id: 'kong-konnect', status: 'available', discoveredCount: 0, config: {}, history: [] },
]

/** Raw inventory for the simulated AWS AgentCore wizard. Provider-specific; not the Declan agent model. */
export const awsInventory: DiscoveredRuntime[] = [
  { id: 'rt-fin-analysis', name: 'fin_analysis', region: 'us-east-1', status: 'READY', nativeProtocol: 'AgentCore HTTP (InvokeAgentRuntime)', a2aInterface: 'exposed', remoteEndpoint: true, framework: 'Strands Agents', description: 'Finance question answering over the warehouse.', skills: ['analyze-financials', 'variance-analysis'], tags: { team: 'finance-eng', env: 'prod' } },
  { id: 'rt-sec-invest', name: 'sec_invest', region: 'us-east-1', status: 'READY', nativeProtocol: 'AgentCore HTTP (InvokeAgentRuntime)', a2aInterface: 'exposed', remoteEndpoint: true, framework: 'Strands Agents', description: 'SOC alert triage and enrichment.', skills: ['triage-alert', 'ioc-enrichment'], tags: { team: 'secops', env: 'prod' } },
  { id: 'rt-procure', name: 'procure', region: 'us-east-1', status: 'READY', nativeProtocol: 'AgentCore HTTP (InvokeAgentRuntime)', a2aInterface: 'not-exposed', remoteEndpoint: true, framework: 'LangChain', description: 'Supplier search and RFQ drafting (pilot).', skills: ['vendor-search', 'rfq-draft'], tags: { team: 'procurement', env: 'stg' } },
  { id: 'rt-expense-bot', name: 'expense_bot', region: 'us-east-1', status: 'READY', nativeProtocol: 'AgentCore HTTP (InvokeAgentRuntime)', a2aInterface: 'unknown', remoteEndpoint: false, framework: 'Custom', description: 'Expense categorization. Runtime is VPC-only; no public or gateway endpoint.', skills: ['categorize-expense'], tags: { team: 'finance-ops', env: 'dev' } },
  { id: 'rt-draft-agent', name: 'draft_agent', region: 'us-east-1', status: 'CREATING', nativeProtocol: 'AgentCore HTTP (InvokeAgentRuntime)', a2aInterface: 'unknown', remoteEndpoint: false, framework: 'Unknown', description: 'Runtime is still being created; metadata is incomplete.', skills: [], tags: {} },
]
export const foundryInventory: DiscoveredRuntime[] = [
  { id: 'asst-support', name: 'cx-support-agent', region: 'westeurope', status: 'READY', nativeProtocol: 'Foundry Threads and Runs API', a2aInterface: 'exposed', remoteEndpoint: true, framework: 'Foundry Agent Service', description: 'Customer support agent with order tools.', skills: ['order-lookup', 'ticket-triage'], tags: { owner: 'cx-eng' } },
  { id: 'asst-sales', name: 'sales-intel-agent', region: 'westeurope', status: 'READY', nativeProtocol: 'Foundry Threads and Runs API', a2aInterface: 'exposed', remoteEndpoint: true, framework: 'Semantic Kernel', description: 'Account briefs and pipeline risk.', skills: ['account-brief'], tags: { owner: 'sales-systems' } },
  { id: 'asst-hr-sandbox', name: 'hr-sandbox', region: 'westeurope', status: 'READY', nativeProtocol: 'Foundry Threads and Runs API', a2aInterface: 'not-exposed', remoteEndpoint: true, framework: 'Foundry Agent Service', description: 'HR experiments. Native Foundry interface only.', skills: ['policy-search'], tags: { owner: 'people-tech' } },
  { id: 'asst-legal-poc', name: 'legal-poc', region: 'westeurope', status: 'READY', nativeProtocol: 'Foundry Threads and Runs API', a2aInterface: 'unknown', remoteEndpoint: false, framework: 'Foundry Agent Service', description: 'Proof of concept. No endpoint is published beyond the project.', skills: [], tags: {} },
]
