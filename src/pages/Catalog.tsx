import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Download, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { PageHeader, Input, Select, EmptyState, Dialog, DialogContent, DialogClose } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Badge, ApprovalBadge, HealthBadge } from '@/components/ui/badge'
import { IconTile } from '@/components/icons'
import { OwnerLine, ProtocolChips, ProviderTag } from '@/components/agent/parts'
import { useScopedAgents } from '@/hooks/useScopedAgents'
import { agentRegistry } from '@/services'
import { toast } from '@/components/ui/toast'
import { download, timeAgo } from '@/lib/utils'
import { envLabel } from '@/lib/labels'
import type { Agent } from '@/domain/types'

export default function Catalog() {
  const agents = useScopedAgents()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [src, setSrc] = useState<'all' | 'seed' | 'local'>('all')
  const [del, setDel] = useState<Agent | null>(null)
  const rows = useMemo(() => agents.filter((a) => (src === 'all' || a.source === src) && (!q || (a.name + a.description + a.declan.domain + a.framework).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => a.name.localeCompare(b.name)), [agents, q, src])
  const exportAll = () => { download('declan-agents.json', JSON.stringify(rows.map((a) => ({ id: a.id, name: a.name, provider: a.provider, version: a.version, endpoint: a.endpoint, a2a: a.a2aCompatible, approval: a.governance.approval })), null, 2)); toast('Exported catalog summary') }

  return (
    <div>
      <PageHeader title="Agent Catalog" description="The registry of record. Registered agents stay in this browser and can be edited or deleted when you registered them."
        actions={<><Button variant="outline" onClick={exportAll}><Download className="h-3.5 w-3.5" />Export</Button><Button variant="primary" asChild><Link to="/agents/new"><Plus className="h-3.5 w-3.5" />Register agent</Link></Button></>} />
      <div className="mb-3 flex flex-wrap gap-2">
        <div className="relative w-full max-w-xs"><Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-subtle" /><Input className="pl-8" placeholder="Filter by name, domain or framework" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter catalog" /></div>
        <Select value={src} onChange={(e) => setSrc(e.target.value as typeof src)} aria-label="Source"><option value="all">All sources</option><option value="seed">Demo dataset</option><option value="local">Registered by me</option></Select>
        <span className="ml-auto self-center text-xs text-muted">{rows.length} agents</span>
      </div>
      {rows.length === 0 ? <EmptyState icon={Search} title="No agents found" description={src === 'local' ? 'You have not registered any agents yet.' : 'Try a different filter.'} action={<Button variant="primary" onClick={() => nav('/agents/new')}>Register an agent</Button>} /> : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full min-w-[1000px] text-[13px]">
            <thead className="border-b border-border bg-raised/40"><tr className="text-left text-[11px] uppercase tracking-wider text-subtle">
              {['Agent', 'Provider', 'Owner', 'Protocol', 'Version', 'Environment', 'Health', 'Governance', 'Updated', ''].map((h) => <th key={h} scope="col" className="px-3 py-2 font-medium">{h}</th>)}
            </tr></thead>
            <tbody>{rows.map((a) => (
              <tr key={a.id} className="border-b border-border/60 last:border-0 hover:bg-raised/40">
                <td className="px-3 py-2.5"><Link to={`/agents/${a.id}`} className="flex items-center gap-2.5"><IconTile name={a.icon} size="sm" /><span className="font-medium hover:text-accent">{a.name}</span>{a.source === 'local' && <Badge tone="accent">Local</Badge>}</Link></td>
                <td className="px-3 py-2.5"><ProviderTag provider={a.provider} /></td><td className="px-3 py-2.5"><OwnerLine agent={a} /></td>
                <td className="px-3 py-2.5"><ProtocolChips agent={a} /></td><td className="mono px-3 py-2.5 text-muted">{a.version}</td>
                <td className="px-3 py-2.5 text-xs text-muted">{envLabel[a.environment]}</td><td className="px-3 py-2.5"><HealthBadge health={a.health} /></td>
                <td className="px-3 py-2.5"><ApprovalBadge status={a.governance.approval} /></td><td className="whitespace-nowrap px-3 py-2.5 text-xs text-subtle">{timeAgo(a.updatedAt)}</td>
                <td className="px-3 py-2.5"><div className="flex justify-end gap-1">
                  {a.source === 'local' ? <>
                    <Button variant="ghost" size="icon-sm" asChild aria-label={`Edit ${a.name}`}><Link to={`/agents/${a.id}/edit`}><Pencil className="h-3.5 w-3.5" /></Link></Button>
                    <Button variant="ghost" size="icon-sm" onClick={() => setDel(a)} aria-label={`Delete ${a.name}`}><Trash2 className="h-3.5 w-3.5" /></Button></> : <span className="px-2 text-[11px] text-subtle">Read only</span>}
                </div></td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
      <Dialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        {del && <DialogContent title="Delete this agent?" description="This removes the registration from this browser. It does not touch the real agent.">
          <p className="text-[13px] text-muted"><b className="text-fg">{del.name}</b> and its access requests will be removed from the catalog.</p>
          <div className="mt-5 flex justify-end gap-2"><DialogClose asChild><Button>Cancel</Button></DialogClose>
            <Button variant="danger" onClick={() => { agentRegistry.remove(del.id); setDel(null); toast(`Deleted ${del.name}`) }}>Delete agent</Button></div>
        </DialogContent>}
      </Dialog>
    </div>
  )
}
