import type { Resource } from '@/domain/types'

export const resources: Resource[] = [
  { id: 'api-erp', kind: 'api', name: 'Core ERP API', provider: 'NetSuite', detail: 'REST · GL, AP, AR, budgets', environment: 'production' },
  { id: 'api-orders', kind: 'api', name: 'Orders API', provider: 'Internal', detail: 'REST · orders, shipments, returns', environment: 'production' },
  { id: 'api-pagerduty', kind: 'api', name: 'PagerDuty API', provider: 'PagerDuty', detail: 'REST · incidents, on-call schedules', environment: 'production' },
  { id: 'api-siem', kind: 'api', name: 'SIEM Search API', provider: 'Splunk', detail: 'REST · searches, notable events', environment: 'production' },
  { id: 'api-coupa', kind: 'api', name: 'Procurement API', provider: 'Coupa', detail: 'REST · suppliers, requisitions, POs', environment: 'staging' },
  { id: 'api-workday', kind: 'api', name: 'HRIS API', provider: 'Workday', detail: 'REST · workers, org, leave balances', environment: 'production' },
  { id: 'llm-claude', kind: 'llm', name: 'Claude', provider: 'Amazon Bedrock', detail: 'Hosted foundation model', environment: 'production' },
  { id: 'llm-gpt', kind: 'llm', name: 'GPT-4.1', provider: 'Azure OpenAI', detail: 'Hosted foundation model', environment: 'production' },
  { id: 'llm-gemini', kind: 'llm', name: 'Gemini 2.5 Pro', provider: 'Vertex AI', detail: 'Hosted foundation model', environment: 'production' },
  { id: 'llm-vllm', kind: 'llm', name: 'Llama 3.3 70B', provider: 'vLLM (in-cluster)', detail: 'Self-hosted model on GPU node pool', environment: 'production' },
  { id: 'data-finance', kind: 'data', name: 'Finance warehouse', provider: 'Snowflake', detail: 'FINANCE_PROD · 412 tables', environment: 'production' },
  { id: 'data-crm', kind: 'data', name: 'CRM data mart', provider: 'Snowflake', detail: 'SALES_MART · accounts, opportunities', environment: 'production' },
  { id: 'data-revenue', kind: 'data', name: 'Revenue mart', provider: 'BigQuery', detail: 'revenue_analytics · bookings, ARR', environment: 'production' },
  { id: 'data-contracts', kind: 'data', name: 'Contract repository', provider: 'SharePoint', detail: '18,400 executed agreements', environment: 'production' },
  { id: 'data-seclake', kind: 'data', name: 'Security data lake', provider: 'Amazon S3', detail: 'Parquet · CloudTrail, EDR, DNS logs', environment: 'production' },
  { id: 'data-hris', kind: 'data', name: 'HR policy library', provider: 'Workday', detail: 'Policies, handbooks, benefit plans', environment: 'production' },
  { id: 'gw-kong-prod', kind: 'gateway', name: 'Kong Gateway · prod-eu', provider: 'Kong', detail: 'Data plane cluster · 6 nodes', environment: 'production' },
  { id: 'gw-konnect-ai', kind: 'gateway', name: 'Kong AI Gateway', provider: 'Kong Konnect', detail: 'Model routing, token quotas', environment: 'production' },
]
export const resourceById = (id: string) => resources.find((r) => r.id === id)
