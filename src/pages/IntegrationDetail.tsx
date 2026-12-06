import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Loader2, Plug, RefreshCw, Rocket, Unplug } from 'lucide-react'
import { Badge, HealthBadge, Simulated } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, EmptyState, Field, Input, KV, Notice, Tabs, TabsContent, TabsList, TabsTrigger, Dialog, DialogContent } from '@/components/ui/primitives'
import { GatewayPublishDialog } from '@/components/agent/GatewayPublish'
import { ProviderTag } from '@/components/agent/parts'
import { useStore } from '@/state/store'
import { useAgents } from '@/hooks/useData'
import { cloudConnectors } from '@/services'
import { integrationMeta } from '@/data/integrationMeta'
import { fmtDateTime, timeAgo } from '@/lib/utils'
import { toast } from '@/components/ui/toast'
import type { Agent, ProviderId } from '@/domain/types'

const providerFor: Record<string, ProviderId | undefined> = { 'aws-agentcore': 'aws-agentcore', 'ms-foundry': 'ms-foundry', 'google-vertex': 'google-vertex', kubernetes: 'kubernetes', 'custom-a2a': 'custom-a2a' }

function KongPanel({ id }: { id: string }) {
  const agents = useAgents()
  const pubs = useStore((s) => s.gatewayPublications)
  const [target, setTarget] = useState<Agent | null>(null)
  const rows = agents.filter((a) => a.declan.gateway.status !== 'not-published' || pubs[a.id] || a.a2aCompatible)
  return (
    <div className="space-y-4">
      <Notice><b>Architecture:</b> Declan is the discovery and management control plane. {integrationMeta[id].name} provides runtime enforcement. Publishing here previews and records a configuration; it never changes a real gateway.</Notice>
      <Card className="overflow-x-auto"><CardHeader title="Agent routes" description="Discovered endpoint, gateway-managed endpoint and policy" actions={<Simulated />} />
        <table className="w-full min-w-[900px] text-[13px]"><thead><tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-subtle">{['Agent', 'Discovered endpoint', 'Gateway-managed endpoint', 'Auth', 'Rate limit', 'Access', 'Status', ''].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
          <tbody>{rows.map((a) => {
            const managed = !!pubs[a.id] || a.declan.gateway.status === 'managed'
            return <tr key={a.id} className="border-b border-border/60 last:border-0 hover:bg-raised/40">
              <td className="px-3 py-2.5"><Link to={`/agents/${a.id}`} className="font-medium hover:text-accent">{a.name}</Link></td>
              <td className="mono max-w-[200px] truncate px-3 py-2.5 text-muted" title={a.endpoint}>{a.endpoint.replace('https://', '')}</td>
              <td className="mono max-w-[200px] truncate px-3 py-2.5">{managed ? (pubs[a.id]?.route ?? a.declan.gateway.managedEndpoint)?.replace('https://', '') : <span className="text-subtle">not published</span>}</td>
              <td className="px-3 py-2.5 text-xs text-muted">{managed ? 'OIDC' : '—'}</td><td className="px-3 py-2.5 text-xs text-muted">{managed ? '120/min' : '—'}</td><td className="px-3 py-2.5 text-xs text-muted">{managed ? 'ACL' : '—'}</td>
              <td className="px-3 py-2.5"><Badge tone={managed ? 'ok' : a.declan.gateway.status === 'discovered' ? 'warn' : 'neutral'} dot>{managed ? 'Deployed' : a.declan.gateway.status === 'discovered' ? 'Route found' : 'Not published'}</Badge></td>
              <td className="px-3 py-2.5 text-right"><Button size="sm" onClick={() => setTarget(a)}><Rocket className="h-3 w-3" />{managed ? 'Update' : 'Publish'}</Button></td></tr>
          })}</tbody></table></Card>
      {target && <GatewayPublishDialog agent={target} open onOpenChange={(o) => !o && setTarget(null)} />}
    </div>
  )
}

export default function IntegrationDetail() {
  const { id = '' } = useParams()
  const meta = integrationMeta[id]
  const state = useStore((s) => s.integrations.find((i) => i.id === id))
  const agents = useAgents()
  const nav = useNavigate()
  const [syncing, setSyncing] = useState(false)
  const [dlg, setDlg] = useState(false)
  const [acct, setAcct] = useState('')
  const [busy, setBusy] = useState(false)
  if (!meta || !state) return <EmptyState icon={Plug} title="Integration not found" action={<Button asChild><Link to="/integrations">Back to integrations</Link></Button>} />
  const prov = providerFor[id]
  const discovered = prov ? agents.filter((a) => a.provider === prov) : []
  const connected = state.status === 'connected'
  const isKong = id.startsWith('kong')
  const sync = async () => { setSyncing(true); await cloudConnectors.sync(id); setSyncing(false); toast('Sync completed (simulated)') }
  const connect = () => { if (meta.wizard) nav(`/integrations/${id}/connect`); else setDlg(true) }
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div><div className="flex items-center gap-2"><h1 className="text-xl font-medium tracking-tight">{meta.name}</h1><Badge tone={connected ? 'ok' : 'neutral'} dot>{connected ? 'Connected' : 'Available'}</Badge><Simulated /></div><p className="mt-1 max-w-2xl text-[13px] text-muted">{meta.description}</p></div>
        <div className="flex gap-2">{connected ? <>
          {meta.wizard && <Button variant="primary" asChild><Link to={`/integrations/${id}/connect`}>Discover and import</Link></Button>}
          <Button onClick={sync} disabled={syncing}>{syncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}Sync now</Button>
          <Button variant="ghost" onClick={() => { cloudConnectors.disconnect(id); toast('Disconnected') }}><Unplug className="h-3.5 w-3.5" />Disconnect</Button></> : <Button variant="primary" onClick={connect}><Plug className="h-3.5 w-3.5" />Connect</Button>}</div>
      </div>
      {meta.note && <Notice className="mb-4" tone="warn">{meta.note}</Notice>}
      <Tabs defaultValue={isKong && connected ? 'gateway' : 'overview'}>
        <TabsList><TabsTrigger value="overview">Overview</TabsTrigger>{isKong && <TabsTrigger value="gateway">Gateway</TabsTrigger>}{prov && <TabsTrigger value="agents">Discovered agents ({discovered.length})</TabsTrigger>}<TabsTrigger value="history">Sync history</TabsTrigger><TabsTrigger value="config">Configuration</TabsTrigger></TabsList>
        <TabsContent value="overview"><div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2"><CardHeader title="Supported capabilities" /><ul className="grid gap-2 p-4 sm:grid-cols-2">{meta.capabilities.map((c) => <li key={c} className="flex items-center gap-2 text-[13px]"><span className="h-1.5 w-1.5 rounded-full bg-accent" />{c}</li>)}</ul></Card>
          <Card><CardHeader title="Status" /><dl className="px-4 py-1"><KV label="Connection">{connected ? 'Connected' : 'Not connected'}</KV><KV label="Account">{state.account ?? '—'}</KV><KV label="Region">{state.region ?? '—'}</KV><KV label="Discovered">{state.discoveredCount}</KV><KV label="Last sync">{state.lastSyncAt ? timeAgo(state.lastSyncAt) : 'never'}</KV></dl></Card></div></TabsContent>
        {isKong && <TabsContent value="gateway">{connected ? <KongPanel id={id} /> : <EmptyState icon={Plug} title="Connect to manage gateway routes" description="Connect this integration to preview and publish routes." action={<Button variant="primary" onClick={connect}>Connect</Button>} />}</TabsContent>}
        {prov && <TabsContent value="agents">{discovered.length === 0 ? <EmptyState icon={Plug} title="No agents discovered yet" description="Connect and import to register agents from this platform." /> :
          <Card><ul>{discovered.map((a) => <li key={a.id}><Link to={`/agents/${a.id}`} className="flex items-center gap-3 border-b border-border/60 px-4 py-2.5 last:border-0 hover:bg-raised/40"><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium">{a.name}</span><span className="block truncate text-xs text-muted">{a.nativeInterface.kind}</span></span><Badge tone={a.a2aCompatible ? 'accent' : 'warn'}>{a.a2aCompatible ? 'A2A' : 'Native only'}</Badge><HealthBadge health={a.health} /><ProviderTag provider={a.provider} /></Link></li>)}</ul></Card>}</TabsContent>}
        <TabsContent value="history">{state.history.length === 0 ? <EmptyState icon={RefreshCw} title="No synchronizations yet" /> :
          <Card><table className="w-full text-[13px]"><thead><tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-subtle"><th className="px-4 py-2 font-medium">When</th><th className="px-2 py-2 font-medium">Result</th><th className="px-2 py-2 font-medium">Discovered</th><th className="px-2 py-2 font-medium">Imported</th><th className="px-4 py-2 font-medium">Note</th></tr></thead>
            <tbody>{state.history.map((h) => <tr key={h.id} className="border-b border-border/60 last:border-0"><td className="px-4 py-2 text-muted">{fmtDateTime(h.at)}</td><td className="px-2 py-2"><Badge tone={h.result === 'success' ? 'ok' : h.result === 'partial' ? 'warn' : 'bad'}>{h.result}</Badge></td><td className="px-2 py-2 tabular-nums">{h.discovered}</td><td className="px-2 py-2 tabular-nums">{h.imported}</td><td className="px-4 py-2 text-muted">{h.note}</td></tr>)}</tbody></table></Card>}</TabsContent>
        <TabsContent value="config"><Card><CardHeader title="Configuration" description="Read-only identity and discovery settings. No secrets are stored." /><dl className="px-4 py-1">{Object.entries(state.config).length ? Object.entries(state.config).map(([k, v]) => <KV key={k} label={k}>{v}</KV>) : <p className="py-4 text-xs text-muted">Not configured. Connect to set it up.</p>}</dl></Card></TabsContent>
      </Tabs>
      <Dialog open={dlg} onOpenChange={setDlg}><DialogContent title={`Connect ${meta.name}`} description="Simulated connection. No credentials are collected.">
        <div className="space-y-4"><Field label={id === 'kong-konnect' ? 'Konnect control plane name' : 'Account or endpoint label'}><Input value={acct} onChange={(e) => setAcct(e.target.value)} placeholder="prod-eu" autoFocus /></Field>
          <Notice>Use a read-only identity. Never paste tokens, keys or secrets here; this form does not store them.</Notice>
          <div className="flex justify-end gap-2"><Button onClick={() => setDlg(false)}>Cancel</Button><Button variant="primary" disabled={!acct.trim() || busy} onClick={async () => { setBusy(true); await cloudConnectors.connect(id, { account: acct.trim() }); setBusy(false); setDlg(false); toast(`Connected ${meta.name} (simulated)`) }}>{busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Connect</Button></div></div></DialogContent></Dialog>
    </div>
  )
}
