import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, UserCheck, X } from 'lucide-react'
import { PageHeader, Card, EmptyState, Notice, Tabs, TabsList, TabsTrigger, Textarea, Dialog, DialogContent } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useStore } from '@/state/store'
import { useAgents } from '@/hooks/useData'
import { accessManagement } from '@/services'
import { RequestAccessDialog } from '@/components/agent/RequestAccess'
import { Select } from '@/components/ui/primitives'
import { envLabel } from '@/lib/labels'
import { timeAgo } from '@/lib/utils'
import { toast } from '@/components/ui/toast'
import type { AccessRequest } from '@/domain/types'

const tone = { pending: 'warn', approved: 'ok', rejected: 'bad' } as const

export default function Access() {
  const reqs = useStore((s) => s.accessRequests)
  const role = useStore((s) => s.prefs.role)
  const agents = useAgents()
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')
  const [view, setView] = useState<'mine' | 'review'>(role === 'admin' ? 'review' : 'mine')
  const [decide, setDecide] = useState<{ r: AccessRequest; status: 'approved' | 'rejected' } | null>(null)
  const [note, setNote] = useState('')
  const [newFor, setNewFor] = useState<string | null>(null)
  const [pick, setPick] = useState(agents[0]?.id ?? '')
  const rows = useMemo(() => reqs.filter((r) => (view === 'review' || r.requester === 'Declan Keane') && (filter === 'all' || r.status === filter)), [reqs, view, filter])
  const pending = reqs.filter((r) => r.status === 'pending').length
  const name = (id: string) => agents.find((a) => a.id === id)
  const target = agents.find((a) => a.id === newFor)

  return (
    <div>
      <PageHeader title="Access Requests" description="Request access to agents and track approval. Admins approve or reject requests."
        actions={<div className="flex items-center gap-2"><Select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Agent to request" className="w-56">{agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select><Button variant="primary" onClick={() => setNewFor(pick)}>New request</Button></div>} />
      <Notice className="mb-4" title="Catalog workflow, not runtime authorization">Approving a request here records the decision. Credentials and runtime policy are issued and enforced by your identity provider and gateway.</Notice>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Tabs value={view} onValueChange={(v) => setView(v as 'mine' | 'review')}><TabsList className="border-0"><TabsTrigger value="mine">My requests</TabsTrigger><TabsTrigger value="review" disabled={role !== 'admin'}>Admin review{pending > 0 && <span className="ml-1.5 rounded-full bg-accent/15 px-1.5 text-[10.5px] text-accent">{pending}</span>}</TabsTrigger></TabsList></Tabs>
        <div className="ml-auto flex gap-1">{(['all', 'pending', 'approved', 'rejected'] as const).map((f) => <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`h-7 rounded-md px-2.5 text-xs capitalize ${filter === f ? 'bg-raised text-fg' : 'text-muted hover:text-fg'}`}>{f}</button>)}</div>
      </div>
      {role !== 'admin' && <p className="mb-3 text-xs text-muted">Switch to Workspace admin in the user menu to review requests.</p>}
      {rows.length === 0 ? <EmptyState icon={UserCheck} title="No requests" description={view === 'mine' ? 'Request access to an agent to see it here.' : 'Nothing matches this filter.'} /> : (
        <div className="space-y-2">{rows.map((r) => (
          <Card key={r.id} className="p-4"><div className="flex flex-wrap items-start gap-4">
            <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><Link to={`/agents/${r.agentId}`} className="text-[13.5px] font-medium hover:text-accent">{name(r.agentId)?.name ?? r.agentId}</Link><Badge tone={tone[r.status]} dot>{r.status}</Badge><Badge>{envLabel[r.environment]}</Badge></div>
              <p className="mt-1 text-[13px] text-muted">{r.useCase}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">{r.permissions.map((p) => <span key={p} className="mono rounded border border-border bg-raised px-1.5 text-subtle">{p}</span>)}</div>
              <p className="mt-2 text-xs text-subtle">{r.requester} · {r.requesterTeam} · {timeAgo(r.createdAt)}{r.decidedBy && <> · {r.status} by {r.decidedBy} {timeAgo(r.decidedAt)}</>}</p>
              {r.decisionNote && <p className="mt-1 text-xs text-muted">Note: {r.decisionNote}</p>}</div>
            {view === 'review' && role === 'admin' && r.status === 'pending' && <div className="flex gap-2"><Button size="sm" variant="danger" onClick={() => { setDecide({ r, status: 'rejected' }); setNote('') }}><X className="h-3 w-3" />Reject</Button><Button size="sm" variant="primary" onClick={() => { setDecide({ r, status: 'approved' }); setNote('') }}><Check className="h-3 w-3" />Approve</Button></div>}
          </div></Card>))}</div>)}
      <Dialog open={!!decide} onOpenChange={(o) => !o && setDecide(null)}>{decide && <DialogContent title={`${decide.status === 'approved' ? 'Approve' : 'Reject'} request`} description={`${decide.r.requester} · ${name(decide.r.agentId)?.name}`}>
        <div className="space-y-4"><Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note to the requester" aria-label="Decision note" />
          <div className="flex justify-end gap-2"><Button onClick={() => setDecide(null)}>Cancel</Button><Button variant={decide.status === 'approved' ? 'primary' : 'danger'} onClick={() => { accessManagement.decide(decide.r.id, decide.status, 'Declan Keane', note || undefined); toast(`Request ${decide.status}`); setDecide(null) }}>{decide.status === 'approved' ? 'Approve' : 'Reject'}</Button></div></div></DialogContent>}</Dialog>
      {target && <RequestAccessDialog key={target.id} agent={target} open onOpenChange={(o) => !o && setNewFor(null)} />}
    </div>
  )
}
