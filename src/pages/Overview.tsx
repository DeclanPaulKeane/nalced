import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Plug, Plus, ShieldAlert } from 'lucide-react'
import { Card, CardHeader, PageHeader, Stat } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Badge, HealthBadge } from '@/components/ui/badge'
import { IconTile } from '@/components/icons'
import { ProviderTag } from '@/components/agent/parts'
import { useScopedAgents } from '@/hooks/useScopedAgents'
import { mcpRegistry } from '@/services'
import { useStore } from '@/state/store'
import { providerLabel } from '@/lib/labels'
import { pct, timeAgo } from '@/lib/utils'
import { ownershipOf } from '@/lib/filters'

function Bar({ value, total, tone = 'accent' }: { value: number; total: number; tone?: string }) {
  return <div className="h-1.5 w-full overflow-hidden rounded-full bg-raised"><div className={`h-full rounded-full bg-${tone}`} style={{ width: `${pct(value, total)}%` }} /></div>
}

export default function Overview() {
  const agents = useScopedAgents()
  const nav = useNavigate()
  const requests = useStore((s) => s.accessRequests)
  const activity = useStore((s) => s.activity)
  const integrations = useStore((s) => s.integrations)
  const mcp = mcpRegistry.list()
  const total = agents.length
  const prod = agents.filter((a) => a.environments.includes('production')).length
  const connectedPlatforms = integrations.filter((i) => i.status === 'connected' && ['aws-agentcore', 'ms-foundry', 'google-vertex', 'kubernetes'].includes(i.id)).length
  const pending = requests.filter((r) => r.status === 'pending').length
  const healthy = agents.filter((a) => a.health === 'healthy').length
  const byProvider = Object.entries(agents.reduce<Record<string, number>>((m, a) => ({ ...m, [a.provider]: (m[a.provider] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1])
  const caps = Object.entries(agents.flatMap((a) => a.declan.capabilities).reduce<Record<string, number>>((m, c) => ({ ...m, [c]: (m[c] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 7)
  const health = { healthy, degraded: agents.filter((a) => a.health === 'degraded').length, down: agents.filter((a) => a.health === 'down').length, unknown: agents.filter((a) => a.health === 'unknown').length }
  const recentReg = [...agents].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 5)
  const recentUpd = [...agents].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)).slice(0, 5)
  const alerts = [
    ...agents.filter((a) => !a.owner).map((a) => ({ id: a.id + 'o', tone: 'bad' as const, text: `${a.name} has no owner`, to: `/agents/${a.id}/governance` })),
    ...agents.filter((a) => a.auth.mechanism === 'unspecified').map((a) => ({ id: a.id + 'a', tone: 'warn' as const, text: `${a.name} has no authentication metadata`, to: `/agents/${a.id}/governance` })),
    ...agents.filter((a) => a.governance.securityReview === 'required').map((a) => ({ id: a.id + 's', tone: 'warn' as const, text: `${a.name} requires a security review`, to: `/agents/${a.id}/governance` })),
    ...agents.filter((a) => a.governance.approval === 'deprecated' && a.health !== 'down').map((a) => ({ id: a.id + 'd', tone: 'warn' as const, text: `${a.name} is deprecated but still reachable`, to: `/agents/${a.id}` })),
    ...agents.filter((a) => a.health === 'down').map((a) => ({ id: a.id + 'h', tone: 'bad' as const, text: `${a.name} is down`, to: `/agents/${a.id}` })),
  ]
  const kinds = ['registration', 'version', 'access', 'governance']

  return (
    <div>
      <PageHeader title="Overview" description="The state of the agent ecosystem across your connected platforms. All figures are computed from the demo dataset."
        actions={<>
          <Button variant="outline" asChild><Link to="/integrations"><Plug className="h-3.5 w-3.5" />Connect platform</Link></Button>
          <Button variant="primary" asChild><Link to="/agents/new"><Plus className="h-3.5 w-3.5" />Register agent</Link></Button>
        </>} />

      <Card className="mb-4">
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 p-5 md:grid-cols-3 xl:grid-cols-6">
          <Stat label="Registered agents" value={total} sub={`${agents.filter((a) => a.source === 'local').length} added locally`} />
          <Stat label="In production" value={prod} sub={`${pct(prod, total)}% of agents`} />
          <Stat label="MCP servers" value={mcp.length} sub={`${mcp.filter((m) => m.health === 'healthy').length} healthy`} />
          <Stat label="Platforms" value={connectedPlatforms} sub="cloud and runtime" />
          <Stat label="Pending requests" value={pending} tone={pending ? 'warn' : undefined} sub={<Link to="/access" className="text-accent hover:underline">Review</Link>} />
          <Stat label="Healthy" value={`${pct(healthy, total)}%`} tone={pct(healthy, total) >= 90 ? 'ok' : 'warn'} sub={`${healthy} of ${total} agents`} />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Recently registered" description="Newest additions to the catalog" actions={<Link to="/agents" className="flex items-center gap-1 text-xs text-accent hover:underline">All agents<ArrowRight className="h-3 w-3" /></Link>} />
          <ul>
            {recentReg.map((a) => (
              <li key={a.id}><Link to={`/agents/${a.id}`} className="flex items-center gap-3 border-b border-border/60 px-4 py-2.5 last:border-0 hover:bg-raised/40">
                <IconTile name={a.icon} size="sm" /><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium">{a.name}</span><span className="block truncate text-xs text-muted">{ownershipOf(a)}</span></span>
                <span className="hidden sm:block"><ProviderTag provider={a.provider} /></span><span className="w-16 text-right text-xs text-subtle">{timeAgo(a.createdAt)}</span>
              </Link></li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Health" description="Current status of all agents" />
          <div className="space-y-3 p-4">
            <div className="flex h-2 overflow-hidden rounded-full bg-raised">
              <div className="bg-ok" style={{ width: `${pct(health.healthy, total)}%` }} /><div className="bg-warn" style={{ width: `${pct(health.degraded, total)}%` }} /><div className="bg-bad" style={{ width: `${pct(health.down, total)}%` }} />
            </div>
            {(['healthy', 'degraded', 'down'] as const).map((h) => (
              <div key={h} className="flex items-center justify-between text-[13px]"><HealthBadge health={h} /><span className="tabular-nums text-muted">{health[h]}</span></div>
            ))}
            <div className="border-t border-border pt-3">
              {agents.filter((a) => a.health !== 'healthy').map((a) => <Link key={a.id} to={`/agents/${a.id}`} className="flex items-center justify-between py-1 text-xs hover:text-accent"><span className="truncate">{a.name}</span><HealthBadge health={a.health} /></Link>)}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="By provider" description="Agents per platform" />
          <div className="space-y-3 p-4">
            {byProvider.map(([p, n]) => (
              <div key={p}><div className="mb-1 flex justify-between text-[13px]"><span>{providerLabel[p as keyof typeof providerLabel]}</span><span className="tabular-nums text-muted">{n}</span></div><Bar value={n} total={total} /></div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Popular capabilities" description="Capabilities declared across agents" />
          <div className="space-y-2.5 p-4">
            {caps.map(([c, n]) => (
              <button key={c} onClick={() => nav(`/discover`)} className="block w-full text-left"><div className="mb-1 flex justify-between text-[13px]"><span>{c}</span><span className="tabular-nums text-muted">{n}</span></div><Bar value={n} total={caps[0][1]} /></button>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Governance and security" description={`${alerts.length} items need attention`} actions={<Link to="/governance" className="text-xs text-accent hover:underline">Open</Link>} />
          <ul className="max-h-[300px] overflow-y-auto">
            {alerts.length === 0 && <li className="p-4 text-xs text-muted">No open findings.</li>}
            {alerts.map((a) => (
              <li key={a.id}><Link to={a.to} className="flex items-start gap-2.5 border-b border-border/60 px-4 py-2.5 text-[13px] last:border-0 hover:bg-raised/40">
                {a.tone === 'bad' ? <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bad" /> : <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warn" />}{a.text}</Link></li>
            ))}
          </ul>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Recently updated" description="Latest versions and changes" />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-[13px]">
              <thead><tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-subtle"><th className="px-4 py-2 font-medium">Agent</th><th className="px-2 py-2 font-medium">Version</th><th className="px-2 py-2 font-medium">Health</th><th className="px-4 py-2 text-right font-medium">Updated</th></tr></thead>
              <tbody>{recentUpd.map((a) => (
                <tr key={a.id} className="border-b border-border/60 last:border-0 hover:bg-raised/40">
                  <td className="px-4 py-2"><Link to={`/agents/${a.id}`} className="font-medium hover:text-accent">{a.name}</Link></td><td className="mono px-2 py-2 text-muted">{a.version}</td>
                  <td className="px-2 py-2"><HealthBadge health={a.health} /></td><td className="px-4 py-2 text-right text-xs text-subtle">{timeAgo(a.updatedAt)}</td>
                </tr>))}</tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader title="Recent activity" actions={<Link to="/activity" className="text-xs text-accent hover:underline">View all</Link>} />
          <ul className="max-h-[300px] overflow-y-auto p-2">
            {activity.filter((e) => kinds.includes(e.kind)).slice(0, 8).map((e) => (
              <li key={e.id} className="flex gap-2.5 rounded-md px-2 py-1.5 text-[12.5px]"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/60" /><span><span className="text-muted">{e.actor}</span> {e.subjectName ? <>on <Link to={`/agents/${e.subjectId}`} className="hover:text-accent">{e.subjectName}</Link>: </> : ''}{e.message}<span className="ml-1.5 text-subtle">{timeAgo(e.at)}</span></span></li>
            ))}
          </ul>
        </Card>
      </div>
      <p className="mt-6 text-xs text-subtle"><Badge>Prototype</Badge> Data is mock data stored in this browser. Catalog governance is separate from runtime enforcement, which your gateway provides.</p>
    </div>
  )
}
