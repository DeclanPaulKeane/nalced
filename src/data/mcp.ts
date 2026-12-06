import type { McpServer } from '@/domain/types'

const t = (name: string, description: string, readOnly = true) => ({ name, description, readOnly })
const o = (team: string, contact: string, email: string, slack?: string) => ({ team, contact, email, slack })

export const mcpServers: McpServer[] = [
  {
    id: 'mcp-github', name: 'GitHub', description: 'Repositories, pull requests, issues and code search across the enterprise organization.',
    endpoint: 'https://mcp.internal.example.com/github', transport: 'streamable-http', provider: 'GitHub', owner: o('Developer Platform', 'Priya Nair', 'priya.nair@example.com', '#devplat'),
    tools: [t('search_code', 'Search code across repositories'), t('get_pull_request', 'Fetch pull request metadata and diff'), t('list_issues', 'List issues with filters'), t('create_issue', 'Open an issue', false), t('comment_on_pull_request', 'Add a review comment', false)],
    resources: [{ uri: 'github://repos/{owner}/{repo}', name: 'Repository', mime: 'application/json' }, { uri: 'github://repos/{owner}/{repo}/contents/{path}', name: 'File contents', mime: 'text/plain' }],
    prompts: [{ name: 'review_pull_request', description: 'Structured code review checklist' }],
    auth: { mechanism: 'oauth2', scopes: ['repo:read', 'issues:write'], identityProvider: 'Okta' }, governance: { approval: 'approved', classification: 'internal' }, health: 'healthy', environment: 'production', icon: 'GitBranch',
  },
  {
    id: 'mcp-salesforce', name: 'Salesforce', description: 'Accounts, contacts, opportunities and cases from the CRM, with field-level security applied.',
    endpoint: 'https://mcp.internal.example.com/salesforce', transport: 'streamable-http', provider: 'Salesforce', owner: o('Sales Systems', 'Marcus Webb', 'marcus.webb@example.com', '#sales-systems'),
    tools: [t('find_account', 'Look up an account by name or domain'), t('get_opportunity', 'Fetch an opportunity with stage history'), t('list_open_cases', 'List open support cases for an account'), t('update_opportunity_note', 'Append a note', false)],
    resources: [{ uri: 'sfdc://account/{id}', name: 'Account', mime: 'application/json' }, { uri: 'sfdc://opportunity/{id}', name: 'Opportunity', mime: 'application/json' }],
    prompts: [{ name: 'account_brief', description: 'Summarize an account for an executive meeting' }],
    auth: { mechanism: 'oauth2', scopes: ['crm.read', 'crm.notes.write'], identityProvider: 'Okta' }, governance: { approval: 'approved', classification: 'confidential' }, health: 'healthy', environment: 'production', icon: 'Cloud',
  },
  {
    id: 'mcp-snowflake', name: 'Snowflake', description: 'Governed, read-only SQL access to curated warehouse schemas with row-level policies.',
    endpoint: 'https://mcp.internal.example.com/snowflake', transport: 'streamable-http', provider: 'Snowflake', owner: o('Data Platform', 'Elena Rossi', 'elena.rossi@example.com', '#data-platform'),
    tools: [t('run_query', 'Run a read-only SQL query (row limit 10,000)'), t('describe_table', 'Return columns and comments'), t('list_schemas', 'List accessible schemas'), t('explain_query', 'Return a query plan')],
    resources: [{ uri: 'snowflake://schema/{db}/{schema}', name: 'Schema catalog', mime: 'application/json' }],
    prompts: [{ name: 'analyze_table', description: 'Profile a table and suggest checks' }],
    auth: { mechanism: 'oidc', scopes: ['warehouse.read'], identityProvider: 'Okta' }, governance: { approval: 'approved', classification: 'confidential' }, health: 'healthy', environment: 'production', icon: 'Snowflake',
  },
  {
    id: 'mcp-postgres', name: 'PostgreSQL', description: 'Read replicas for operational databases. Writes are not exposed through this server.',
    endpoint: 'https://mcp.internal.example.com/postgres', transport: 'sse', provider: 'PostgreSQL', owner: o('Data Platform', 'Elena Rossi', 'elena.rossi@example.com', '#data-platform'),
    tools: [t('query', 'Run a read-only SQL query'), t('list_tables', 'List tables in a schema'), t('describe_table', 'Describe columns and indexes')],
    resources: [{ uri: 'postgres://{db}/schema', name: 'Database schema', mime: 'application/json' }],
    prompts: [],
    auth: { mechanism: 'mtls', scopes: [], identityProvider: 'Internal CA' }, governance: { approval: 'approved', classification: 'internal' }, health: 'degraded', environment: 'production', icon: 'Database',
  },
  {
    id: 'mcp-jira', name: 'Jira', description: 'Issue search, creation and transitions for engineering and IT projects.',
    endpoint: 'https://mcp.internal.example.com/jira', transport: 'streamable-http', provider: 'Atlassian', owner: o('IT Systems', 'Hannah Lee', 'hannah.lee@example.com', '#it-systems'),
    tools: [t('search_issues', 'Search with JQL'), t('get_issue', 'Fetch an issue'), t('create_issue', 'Create an issue', false), t('transition_issue', 'Move an issue between states', false)],
    resources: [{ uri: 'jira://project/{key}', name: 'Project', mime: 'application/json' }],
    prompts: [{ name: 'triage_ticket', description: 'Classify and prioritize a new ticket' }],
    auth: { mechanism: 'oauth2', scopes: ['jira.read', 'jira.write'], identityProvider: 'Okta' }, governance: { approval: 'approved', classification: 'internal' }, health: 'healthy', environment: 'production', icon: 'KanbanSquare',
  },
  {
    id: 'mcp-confluence', name: 'Confluence', description: 'Search and read wiki pages and spaces. Restricted spaces are filtered by the caller identity.',
    endpoint: 'https://mcp.internal.example.com/confluence', transport: 'streamable-http', provider: 'Atlassian', owner: o('IT Systems', 'Hannah Lee', 'hannah.lee@example.com', '#it-systems'),
    tools: [t('search_pages', 'Full-text search'), t('get_page', 'Fetch page content as markdown'), t('list_spaces', 'List accessible spaces')],
    resources: [{ uri: 'confluence://space/{key}', name: 'Space', mime: 'application/json' }, { uri: 'confluence://page/{id}', name: 'Page', mime: 'text/markdown' }],
    prompts: [],
    auth: { mechanism: 'oauth2', scopes: ['wiki.read'], identityProvider: 'Okta' }, governance: { approval: 'approved', classification: 'internal' }, health: 'healthy', environment: 'production', icon: 'BookOpen',
  },
  {
    id: 'mcp-kb', name: 'Internal Knowledge Base', description: 'Curated policies, runbooks and product documentation indexed for retrieval.',
    endpoint: 'https://mcp.internal.example.com/kb', transport: 'streamable-http', provider: 'Internal', owner: null,
    tools: [t('search', 'Hybrid keyword and vector search'), t('get_document', 'Fetch a document by id')],
    resources: [{ uri: 'kb://collection/{name}', name: 'Collection', mime: 'application/json' }],
    prompts: [{ name: 'answer_with_citations', description: 'Answer using retrieved passages and cite them' }],
    auth: { mechanism: 'api-key', scopes: [], identityProvider: 'Internal' }, governance: { approval: 'unreviewed', classification: 'internal' }, health: 'healthy', environment: 'production', icon: 'Library',
  },
  {
    id: 'mcp-k8s', name: 'Kubernetes Operations', description: 'Cluster inspection and guarded operational actions. Mutating tools require a human approval token.',
    endpoint: 'https://mcp.internal.example.com/k8s', transport: 'streamable-http', provider: 'Kubernetes', owner: o('Platform Engineering', 'Tomás Herrera', 'tomas.herrera@example.com', '#platform-eng'),
    tools: [t('get_pods', 'List pods with status'), t('describe_resource', 'Describe any resource'), t('get_logs', 'Fetch recent container logs'), t('get_events', 'List cluster events'), t('rollout_restart', 'Restart a deployment', false), t('scale_deployment', 'Change replica count', false)],
    resources: [{ uri: 'k8s://{cluster}/namespaces/{ns}', name: 'Namespace', mime: 'application/json' }],
    prompts: [{ name: 'investigate_crashloop', description: 'Guided CrashLoopBackOff investigation' }],
    auth: { mechanism: 'mtls', scopes: ['cluster.read', 'cluster.operate'], identityProvider: 'SPIFFE' }, governance: { approval: 'approved', classification: 'restricted' }, health: 'healthy', environment: 'production', icon: 'Boxes',
  },
]
export const mcpById = (id: string) => mcpServers.find((m) => m.id === id)
