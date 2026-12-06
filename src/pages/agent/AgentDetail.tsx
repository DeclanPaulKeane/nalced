import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Check, Copy, FileJson, KeyRound, Pencil, Play, Trash2 } from 'lucide-react'
import { useAgent } from '@/hooks/useData'
import { IconTile } from '@/components/icons'
import { ApprovalBadge, Badge, HealthBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, Tabs, TabsContent, TabsList, TabsTrigger, EmptyState, Dialog, DialogContent, DialogClose } from '@/components/ui/primitives'
import { RequestAccessDialog } from '@/components/agent/RequestAccess'
import { ProtocolChips, ProviderTag } from '@/components/agent/parts'
import { ActivityTab, CardTab, ConnectTab, DependenciesTab, GovernanceTab, OverviewTab, PlaygroundTab, SkillsTab } from './tabs'
import { agentRegistry } from '@/services'
import { envLabel } from '@/lib/labels'
import { copyText } from '@/lib/utils'
import { toast } from '@/components/ui/toast'
import { Bot } from 'lucide-react'

const TABS = ['overview', 'skills', 'connect', 'card', 'playground', 'dependencies', 'governance', 'activity'] as const
const TAB_LABEL: Record<(typeof TABS)[number], string> = { overview: 'Overview', skills: 'Skills', connect: 'Connect', card: 'Agent Card', playground: 'Playground', dependencies: 'Dependencies', governance: 'Governance', activity: 'Activity' }

export default function AgentDetail() {
  const { id, tab } = useParams()
  const agent = useAgent(id)
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [access, setAccess] = useState(false)
  const [del, setDel] = useState(false)
  const [version, setVersion] = useState<string | null>(null)
  if (!agent) return <EmptyState icon={Bot} title="Agent not found" description={`No agent with id "${id}" is registered.`} action={<Button asChild variant="primary"><Link to="/agents">Back to catalog</Link></Button>} />
  const current = (TABS as readonly string[]).includes(tab ?? '') ? (tab as (typeof TABS)[number]) : 'overview'
  const v = version ?? agent.version
  const go = (t: string) => nav(`/agents/${agent.id}/${t}`)
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start gap-4">
        <IconTile name={agent.icon} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-medium tracking-tight">{agent.name}</h1>
            <Select value={v} onChange={(e) => setVersion(e.target.value)} aria-label="Version" className="w-28">{agent.versions.map((x) => <option key={x.version} value={x.version}>v{x.version}</option>)}</Select>
            {agent.source === 'local' && <Badge tone="accent">Local</Badge>}
          </div>
          <p className="mt-1 max-w-3xl text-[13px] text-muted">{agent.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            <ProviderTag provider={agent.provider} /><span>{agent.owner ? agent.owner.team : <span className="text-bad">No owner</span>}</span><span>{envLabel[agent.environment]}</span>
            <HealthBadge health={agent.health} /><ApprovalBadge status={agent.governance.approval} /><ProtocolChips agent={agent} />
          </div>
          {agent.versions.find((x) => x.version === v) && v !== agent.version && <p className="mt-2 text-xs text-warn">Viewing v{v}: {agent.versions.find((x) => x.version === v)!.notes}. Showing metadata for the latest version with this version number (simulated history).</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={() => go('playground')}><Play className="h-3.5 w-3.5" />Try agent</Button>
          <Button onClick={() => setAccess(true)}><KeyRound className="h-3.5 w-3.5" />Request access</Button>
          <CopyEndpoint url={agent.endpoint} />
          <Button onClick={() => go('card')}><FileJson className="h-3.5 w-3.5" />Agent Card</Button>
          {agent.source === 'local' && <><Button variant="ghost" size="icon" asChild aria-label="Edit"><Link to={`/agents/${agent.id}/edit`}><Pencil className="h-3.5 w-3.5" /></Link></Button><Button variant="ghost" size="icon" onClick={() => setDel(true)} aria-label="Delete agent"><Trash2 className="h-3.5 w-3.5" /></Button></>}
        </div>
      </div>
      <Tabs value={current} onValueChange={go}>
        <TabsList>{TABS.map((t) => <TabsTrigger key={t} value={t}>{TAB_LABEL[t]}</TabsTrigger>)}</TabsList>
        <TabsContent value="overview"><OverviewTab agent={agent} /></TabsContent>
        <TabsContent value="skills"><SkillsTab agent={agent} /></TabsContent>
        <TabsContent value="connect"><ConnectTab agent={agent} /></TabsContent>
        <TabsContent value="card"><CardTab agent={agent} version={v} versions={agent.versions.map((x) => x.version)} onVersion={setVersion} /></TabsContent>
        <TabsContent value="playground"><PlaygroundTab agent={agent} params={params} /></TabsContent>
        <TabsContent value="dependencies"><DependenciesTab agent={agent} /></TabsContent>
        <TabsContent value="governance"><GovernanceTab agent={agent} /></TabsContent>
        <TabsContent value="activity"><ActivityTab agent={agent} /></TabsContent>
      </Tabs>
      <RequestAccessDialog agent={agent} open={access} onOpenChange={setAccess} />
      <Dialog open={del} onOpenChange={setDel}><DialogContent title="Delete this agent?" description="This removes the registration from this browser. It does not touch the real agent.">
        <div className="flex justify-end gap-2"><DialogClose asChild><Button>Cancel</Button></DialogClose><Button variant="danger" onClick={() => { agentRegistry.remove(agent.id); toast(`Deleted ${agent.name}`); nav('/agents') }}>Delete agent</Button></div></DialogContent></Dialog>
    </div>
  )
}

function CopyEndpoint({ url }: { url: string }) {
  const [ok, setOk] = useState(false)
  return <Button onClick={async () => { if (await copyText(url)) { setOk(true); toast('Endpoint copied'); setTimeout(() => setOk(false), 1200) } else toast('Copy is blocked by the browser', 'bad') }}>{ok ? <Check className="h-3.5 w-3.5 text-ok" /> : <Copy className="h-3.5 w-3.5" />}Copy endpoint</Button>
}
