import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { PageHeader, Input, Select, EmptyState } from '@/components/ui/primitives'
import { Badge, ApprovalBadge, HealthBadge } from '@/components/ui/badge'
import { NamedIcon } from '@/components/icons'
import { mcpRegistry } from '@/services'
import { authLabel, classLabel } from '@/lib/labels'
import { useAgents } from '@/hooks/useData'

export default function McpRegistry() {
  const agents = useAgents()
  const all = mcpRegistry.list()
  const [q, setQ] = useState('')
  const [transport, setTransport] = useState('all')
  const [approval, setApproval] = useState('all')
  const [auth, setAuth] = useState('all')
  const rows = useMemo(() => all.filter((m) => (transport === 'all' || m.transport === transport) && (approval === 'all' || m.governance.approval === approval) && (auth === 'all' || m.auth.mechanism === auth) && (!q || (m.name + m.description + m.tools.map((t) => t.name).join(' ')).toLowerCase().includes(q.toLowerCase()))), [all, q, transport, approval, auth])
  return (
    <div>
      <PageHeader title="MCP Registry" description="Model Context Protocol servers that agents use for tools, resources and prompts." />
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative w-full max-w-xs"><Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-subtle" /><Input className="pl-8" placeholder="Search servers and tools" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search MCP servers" /></div>
        <Select value={transport} onChange={(e) => setTransport(e.target.value)} aria-label="Transport"><option value="all">All transports</option><option value="streamable-http">Streamable HTTP</option><option value="sse">SSE</option><option value="stdio">stdio</option></Select>
        <Select value={approval} onChange={(e) => setApproval(e.target.value)} aria-label="Approval"><option value="all">All approvals</option><option value="approved">Approved</option><option value="unreviewed">Unreviewed</option></Select>
        <Select value={auth} onChange={(e) => setAuth(e.target.value)} aria-label="Authentication"><option value="all">All authentication</option>{['oauth2', 'oidc', 'mtls', 'api-key'].map((a) => <option key={a} value={a}>{authLabel[a as keyof typeof authLabel]}</option>)}</Select>
      </div>
      {rows.length === 0 ? <EmptyState icon={Search} title="No servers match" description="Clear a filter to see more." /> : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((m) => (
            <Link key={m.id} to={`/mcp/${m.id}`} className="flex flex-col rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/40 hover:bg-raised/40">
              <div className="flex items-start gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-raised text-ok"><NamedIcon name={m.icon} className="h-4 w-4" /></div>
                <div className="min-w-0 flex-1"><h3 className="text-[13.5px] font-medium">{m.name}</h3><p className="text-xs text-muted">{m.owner?.team ?? <span className="text-bad">No owner</span>}</p></div><HealthBadge health={m.health} /></div>
              <p className="mt-3 line-clamp-2 text-[12.5px] text-muted">{m.description}</p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4"><Badge>{m.tools.length} tools</Badge><Badge>{m.transport}</Badge><Badge>{authLabel[m.auth.mechanism]}</Badge><span className="ml-auto"><ApprovalBadge status={m.governance.approval} /></span></div>
              <p className="mt-2 text-xs text-subtle">{agents.filter((a) => a.dependencies.some((d) => d.target === m.id)).length} connected agents · {classLabel[m.governance.classification]}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
