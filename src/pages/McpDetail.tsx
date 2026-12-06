import { Link, useParams } from 'react-router-dom'
import { Library } from 'lucide-react'
import { Badge, ApprovalBadge, HealthBadge } from '@/components/ui/badge'
import { Card, CardHeader, EmptyState, KV, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { CodeBlock, CopyButton } from '@/components/ui/code'
import { NamedIcon } from '@/components/icons'
import { ProviderTag } from '@/components/agent/parts'
import { mcpRegistry } from '@/services'
import { useAgents } from '@/hooks/useData'
import { authLabel, classLabel, envLabel } from '@/lib/labels'

export default function McpDetail() {
  const { id } = useParams()
  const m = mcpRegistry.get(id ?? '')
  const agents = useAgents()
  if (!m) return <EmptyState icon={Library} title="MCP server not found" action={<Button asChild><Link to="/mcp">Back to registry</Link></Button>} />
  const connected = agents.filter((a) => a.dependencies.some((d) => d.target === m.id))
  const cfg = JSON.stringify({ mcpServers: { [m.id.replace('mcp-', '')]: { type: m.transport === 'stdio' ? 'stdio' : 'http', url: m.endpoint, headers: m.auth.mechanism === 'oauth2' || m.auth.mechanism === 'oidc' ? { Authorization: 'Bearer ${DECLAN_TOKEN}' } : undefined } } }, null, 2)
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-raised text-ok"><NamedIcon name={m.icon} className="h-6 w-6" /></div>
        <div className="min-w-0 flex-1"><h1 className="text-xl font-medium tracking-tight">{m.name}</h1><p className="mt-1 max-w-3xl text-[13px] text-muted">{m.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2"><HealthBadge health={m.health} /><ApprovalBadge status={m.governance.approval} /><Badge>{m.transport}</Badge><Badge>{envLabel[m.environment]}</Badge><span className="text-xs text-muted">{m.owner?.team ?? <span className="text-bad">No owner</span>}</span></div></div>
        <CopyButton text={m.endpoint} label="Copy endpoint" />
      </div>
      <Tabs defaultValue="tools">
        <TabsList><TabsTrigger value="tools">Tools ({m.tools.length})</TabsTrigger><TabsTrigger value="resources">Resources ({m.resources.length})</TabsTrigger><TabsTrigger value="prompts">Prompts ({m.prompts.length})</TabsTrigger><TabsTrigger value="agents">Connected agents ({connected.length})</TabsTrigger><TabsTrigger value="connect">Connect</TabsTrigger></TabsList>
        <TabsContent value="tools"><Card><ul>{m.tools.map((t) => <li key={t.name} className="flex items-start gap-3 border-b border-border/60 px-4 py-3 last:border-0"><span className="mono rounded border border-border bg-raised px-1.5 py-0.5 text-fg">{t.name}</span><span className="flex-1 text-[13px] text-muted">{t.description}</span><Badge tone={t.readOnly ? 'ok' : 'warn'}>{t.readOnly ? 'read-only' : 'can modify'}</Badge></li>)}</ul></Card></TabsContent>
        <TabsContent value="resources"><Card>{m.resources.length ? <ul>{m.resources.map((r) => <li key={r.uri} className="flex items-center gap-3 border-b border-border/60 px-4 py-3 last:border-0"><span className="mono flex-1 text-fg">{r.uri}</span><span className="text-xs text-muted">{r.name}</span><Badge>{r.mime}</Badge></li>)}</ul> : <p className="p-4 text-xs text-muted">This server exposes no resources.</p>}</Card></TabsContent>
        <TabsContent value="prompts"><Card>{m.prompts.length ? <ul>{m.prompts.map((p) => <li key={p.name} className="flex items-center gap-3 border-b border-border/60 px-4 py-3 last:border-0"><span className="mono text-fg">{p.name}</span><span className="text-[13px] text-muted">{p.description}</span></li>)}</ul> : <p className="p-4 text-xs text-muted">This server exposes no prompts.</p>}</Card></TabsContent>
        <TabsContent value="agents">{connected.length === 0 ? <EmptyState icon={Library} title="No agents use this server" /> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{connected.map((a) => { const d = a.dependencies.find((x) => x.target === m.id)!; return <Link key={a.id} to={`/agents/${a.id}`} className="rounded-lg border border-border bg-surface p-4 hover:border-accent/40"><p className="text-[13.5px] font-medium">{a.name}</p><div className="mt-1 flex items-center gap-2"><ProviderTag provider={a.provider} /><Badge tone={d.source === 'declared' ? 'neutral' : d.source === 'both' ? 'ok' : 'warn'}>{d.source}</Badge></div></Link> })}</div>}
          <p className="mt-3 text-xs text-subtle">Blast radius: changing this server can affect {connected.length} agent{connected.length === 1 ? '' : 's'}. See the <Link to="/graph" className="text-accent hover:underline">dependency graph</Link>.</p></TabsContent>
        <TabsContent value="connect"><div className="grid gap-4 lg:grid-cols-2"><Card><CardHeader title="Access" /><dl className="px-4 py-1"><KV label="Endpoint" mono>{m.endpoint}</KV><KV label="Transport">{m.transport}</KV><KV label="Authentication">{authLabel[m.auth.mechanism]}</KV><KV label="Identity provider">{m.auth.identityProvider}</KV><KV label="Scopes">{m.auth.scopes.join(', ') || 'None'}</KV><KV label="Data classification">{classLabel[m.governance.classification]}</KV></dl></Card>
          <CodeBlock code={cfg} lang="json" title="MCP client configuration (illustrative)" /></div></TabsContent>
      </Tabs>
    </div>
  )
}
