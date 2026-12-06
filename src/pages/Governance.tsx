import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react'
import { PageHeader, Card, CardHeader, Notice, Tabs, TabsList, TabsTrigger, TabsContent, EmptyState } from '@/components/ui/primitives'
import { Badge, ApprovalBadge, ReviewBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useScopedAgents } from '@/hooks/useScopedAgents'
import { useStore } from '@/state/store'
import { agentRegistry } from '@/services'
import { fmtDateTime } from '@/lib/utils'
import { toast } from '@/components/ui/toast'
import { logActivity } from '@/state/store'
import type { Agent } from '@/domain/types'

function List({ agents, empty, extra }: { agents: Agent[]; empty: string; extra?: (a: Agent) => React.ReactNode }) {
  if (agents.length === 0) return <EmptyState icon={CheckCircle2} title={empty} />
  return <Card><ul>{agents.map((a) => <li key={a.id} className="flex flex-wrap items-center gap-3 border-b border-border/60 px-4 py-2.5 last:border-0">
    <Link to={`/agents/${a.id}/governance`} className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium hover:text-accent">{a.name}</span><span className="block truncate text-xs text-muted">{a.owner?.team ?? 'No owner'} · {a.declan.domain}</span></Link>
    <ApprovalBadge status={a.governance.approval} /><ReviewBadge status={a.governance.securityReview} />{extra?.(a)}</li>)}</ul></Card>
}

export default function Governance() {
  const agents = useScopedAgents()
  const audit = useStore((s) => s.activity.filter((e) => ['governance', 'ownership', 'access', 'registration', 'gateway'].includes(e.kind)))
  const [tab, setTab] = useState('approved')
  const groups = {
    approved: agents.filter((a) => a.governance.approval === 'approved'),
    unreviewed: agents.filter((a) => a.governance.approval === 'unreviewed'),
    deprecated: agents.filter((a) => a.governance.approval === 'deprecated'),
    owner: agents.filter((a) => !a.owner),
    auth: agents.filter((a) => a.auth.mechanism === 'unspecified'),
    review: agents.filter((a) => a.governance.securityReview === 'required' || a.governance.securityReview === 'pending'),
  }
  const approve = (a: Agent) => {
    if (a.source !== 'local') { toast('Demo agents are read-only. Register an agent to try approval.', 'info'); return }
    agentRegistry.update(a.id, { governance: { ...a.governance, approval: 'approved', securityReview: 'passed' } })
    logActivity({ actor: 'You', kind: 'governance', subjectId: a.id, subjectName: a.name, message: 'Approved after review' }); toast(`Approved ${a.name}`)
  }
  const tiles: [string, keyof typeof groups, 'ok' | 'warn' | 'bad' | undefined][] = [['Approved', 'approved', 'ok'], ['Unreviewed', 'unreviewed', 'warn'], ['Deprecated', 'deprecated', undefined], ['Missing owner', 'owner', 'bad'], ['Missing auth metadata', 'auth', 'warn'], ['Security review needed', 'review', 'warn']]
  return (
    <div>
      <PageHeader title="Governance" description="Catalog-level review, ownership and metadata quality across all agents." />
      <Notice className="mb-5" tone="warn" title="Catalog governance is not runtime enforcement"><ShieldAlert className="mr-1 inline h-3.5 w-3.5" />These statuses describe review and intent. Blocking a call, validating a token or limiting traffic happens in your identity provider and gateway.</Notice>
      <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
        {tiles.map(([label, key, t]) => (
          <button key={key} onClick={() => setTab(key)} className={`rounded-lg border p-3 text-left transition-colors ${tab === key ? 'border-accent/50 bg-accent/5' : 'border-border bg-surface hover:border-accent/30'}`}>
            <p className="label">{label}</p><p className={`mt-1 text-xl font-medium tabular-nums ${t === 'ok' ? 'text-ok' : t === 'warn' && groups[key].length ? 'text-warn' : t === 'bad' && groups[key].length ? 'text-bad' : ''}`}>{groups[key].length}</p></button>))}
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="hidden"><TabsTrigger value="x">x</TabsTrigger></TabsList>
        <TabsContent value="approved" className="pt-0"><List agents={groups.approved} empty="No approved agents" /></TabsContent>
        <TabsContent value="unreviewed" className="pt-0"><List agents={groups.unreviewed} empty="Nothing waiting for review" extra={(a) => <Button size="sm" onClick={() => approve(a)}>Approve</Button>} /></TabsContent>
        <TabsContent value="deprecated" className="pt-0"><List agents={groups.deprecated} empty="No deprecated agents" /></TabsContent>
        <TabsContent value="owner" className="pt-0"><List agents={groups.owner} empty="Every agent has an owner" extra={() => <Badge tone="bad"><AlertTriangle className="mr-1 h-3 w-3" />No owner</Badge>} /></TabsContent>
        <TabsContent value="auth" className="pt-0"><List agents={groups.auth} empty="All agents document authentication" extra={() => <Badge tone="warn">Auth not documented</Badge>} /></TabsContent>
        <TabsContent value="review" className="pt-0"><List agents={groups.review} empty="No security reviews pending" /></TabsContent>
      </Tabs>
      <Card className="mt-6"><CardHeader title="Audit trail" description="Governance, ownership, access and registration events" />
        <ul className="max-h-[420px] overflow-y-auto">{audit.map((e) => <li key={e.id} className="flex items-start gap-3 border-b border-border/60 px-4 py-2.5 text-[13px] last:border-0"><Badge>{e.kind}</Badge><span className="min-w-0 flex-1"><span className="text-muted">{e.actor}</span> · {e.subjectName && <Link to={`/agents/${e.subjectId}`} className="hover:text-accent">{e.subjectName}: </Link>}{e.message}</span><span className="shrink-0 text-xs text-subtle">{fmtDateTime(e.at)}</span></li>)}</ul></Card>
    </div>
  )
}
