import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, AlertTriangle, XCircle, FilePlus2 } from 'lucide-react'
import { PageHeader, Card, CardHeader, Notice } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CardEditor } from '@/components/agent/CardEditor'
import { useAgents } from '@/hooks/useData'
import { draftCardFor, validateAgentCard, A2A_SPEC_URL, A2A_VERSION } from '@/lib/a2a'
import { cn } from '@/lib/utils'
import { agentRegistry } from '@/services'

export default function AgentCards() {
  const agents = useAgents()
  const nav = useNavigate()
  const [sel, setSel] = useState('financial-analysis')
  const rows = useMemo(() => agents.map((a) => ({ a, r: a.card ? validateAgentCard(a.card) : null })), [agents])
  const cur = agents.find((a) => a.id === sel) ?? agents[0]
  const withCards = rows.filter((x) => x.a.card).length
  return (
    <div>
      <PageHeader title="Agent Cards" description={`A2A Agent Cards for registered agents, validated against protocol version ${A2A_VERSION}.`}
        actions={<Button variant="primary" onClick={() => nav('/agents/new')}><FilePlus2 className="h-3.5 w-3.5" />Import a card</Button>} />
      <Notice className="mb-4">{withCards} of {agents.length} agents publish an A2A card. The rest are native-only; Declan can draft a wrapper card for them. See the <a className="text-accent hover:underline" href={A2A_SPEC_URL} target="_blank" rel="noreferrer">A2A specification</a>.</Notice>
      <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card className="h-fit overflow-hidden"><CardHeader title="Agents" />
          <ul className="max-h-[640px] overflow-y-auto">{rows.map(({ a, r }) => (
            <li key={a.id}><button onClick={() => setSel(a.id)} className={cn('flex w-full items-center gap-2.5 border-b border-border/60 px-4 py-2.5 text-left text-[13px] last:border-0 hover:bg-raised/50', sel === a.id && 'bg-raised')}>
              {!r ? <XCircle className="h-3.5 w-3.5 shrink-0 text-subtle" /> : r.valid && r.warnings.length === 0 ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-ok" /> : r.valid ? <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-warn" /> : <XCircle className="h-3.5 w-3.5 shrink-0 text-bad" />}
              <span className="min-w-0 flex-1 truncate">{a.name}</span>{!a.card && <Badge>no card</Badge>}</button></li>))}</ul></Card>
        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-medium">{cur.name}</h2><Link to={`/agents/${cur.id}/card`} className="text-xs text-accent hover:underline">Open agent</Link></div>
          {!cur.card && <Notice tone="warn" className="mb-3" title="Draft card">This agent has no native card. This is a Declan-generated draft, not published by the agent.</Notice>}
          <CardEditor key={cur.id} card={cur.card ?? draftCardFor(cur)} filename={`${cur.id}-agent-card.json`}
            onSave={cur.source === 'local' && cur.card ? (c) => agentRegistry.update(cur.id, { card: c }) : undefined}
            readOnlyReason={cur.source === 'local' && cur.card ? undefined : 'Demo agents are read-only. Edits are a scratch pad; download the JSON to keep them.'} />
        </div>
      </div>
    </div>
  )
}
