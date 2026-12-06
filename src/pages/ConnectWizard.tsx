import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react'
import type { Agent, DiscoveredRuntime } from '@/domain/types'
import { PageHeader, Card, Field, Select, Notice, Checkbox, EmptyState, KV } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Badge, Simulated } from '@/components/ui/badge'
import { CodeBlock } from '@/components/ui/code'
import { cloudConnectors } from '@/services'
import { normalizeRuntime } from '@/adapters'
import { cn } from '@/lib/utils'
import { toast } from '@/components/ui/toast'
import { Plug } from 'lucide-react'

const CFG = {
  'aws-agentcore': {
    name: 'AWS Bedrock AgentCore', scopeLabel: 'AWS account', accounts: ['111122223333 · prod-agents', '444455556666 · sandbox', '777788889999 · data-platform'], regionLabel: 'Region', regions: ['us-east-1', 'us-west-2', 'eu-west-1'],
    approach: 'Create a cross-account IAM role that Declan assumes. It has read-only permissions and an external ID. Declan never receives access keys.',
    code: { lang: 'json' as const, title: 'IAM policy (illustrative)', text: JSON.stringify({ Version: '2012-10-17', Statement: [{ Sid: 'DeclanDiscoveryReadOnly', Effect: 'Allow', Action: ['bedrock-agentcore:ListAgentRuntimes', 'bedrock-agentcore:GetAgentRuntime', 'bedrock-agentcore:ListAgentRuntimeVersions', 'tag:GetResources'], Resource: '*' }] }, null, 2) },
    trust: 'Trust policy: allow sts:AssumeRole from the Declan principal with a unique sts:ExternalId.',
    nativeLabel: 'AgentCore Runtime',
  },
  'ms-foundry': {
    name: 'Microsoft Foundry', scopeLabel: 'Azure subscription', accounts: ['contoso-prod · 0a1b…c2d3', 'contoso-dev · 4e5f…a6b7'], regionLabel: 'Foundry project', regions: ['agents-prod (westeurope)', 'agents-dev (westeurope)'],
    approach: 'Register a Microsoft Entra application for Declan and grant it the Reader role on the Foundry project. Use workload identity federation so no client secret is stored.',
    code: { lang: 'bash' as const, title: 'Azure CLI (illustrative)', text: 'az role assignment create \\\n  --assignee <declan-discovery-app-id> \\\n  --role "Reader" \\\n  --scope /subscriptions/<sub>/resourceGroups/<rg>/providers/Microsoft.CognitiveServices/accounts/<acct>/projects/<project>' },
    trust: 'Federated credential: trust tokens issued to the Declan workload identity. No client secret is created.',
    nativeLabel: 'Foundry Agent Service',
  },
} as const
const STEPS = ['Account', 'Access', 'Connect', 'Discover', 'Select', 'Preview', 'Register']

export default function ConnectWizard() {
  const { id = '' } = useParams()
  const cfg = CFG[id as keyof typeof CFG]
  const [step, setStep] = useState(0)
  const [account, setAccount] = useState<string>(cfg?.accounts[0] ?? '')
  const [region, setRegion] = useState<string>(cfg?.regions[0] ?? '')
  const [ack, setAck] = useState(false)
  const [checks, setChecks] = useState<number>(0)
  const [runtimes, setRuntimes] = useState<DiscoveredRuntime[] | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [done, setDone] = useState<Agent[]>([])
  const [busy, setBusy] = useState(false)
  const selected = useMemo(() => (runtimes ?? []).filter((r) => picked.includes(r.id)), [runtimes, picked])
  if (!cfg) return <EmptyState icon={Plug} title="No wizard for this integration" action={<Button asChild><Link to="/integrations">Back</Link></Button>} />
  const provider = id as 'aws-agentcore' | 'ms-foundry'

  const connect = async () => {
    setBusy(true); setChecks(0)
    for (let i = 1; i <= 3; i++) { await new Promise((r) => setTimeout(r, 550)); setChecks(i) }
    await cloudConnectors.connect(id, { account, region })
    setBusy(false)
  }
  const discover = async () => { setStep(3); setRuntimes(null); const r = await cloudConnectors.discoverRuntimes(id); setRuntimes(r); setPicked(r.filter((x) => x.status === 'READY' && x.remoteEndpoint).map((x) => x.id)) }
  const register = () => { const agents = cloudConnectors.importRuntimes(id, selected); setDone(agents); setStep(6); toast(`Registered ${agents.length} agents`) }
  const a2aBadge = (r: DiscoveredRuntime) => r.a2aInterface === 'exposed' ? <Badge tone="accent">A2A exposed</Badge> : r.a2aInterface === 'not-exposed' ? <Badge tone="warn">Native only</Badge> : <Badge>A2A unknown</Badge>

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={`Connect ${cfg.name}`} description="A simulated discovery flow. No credentials are collected or stored." actions={<Simulated label="Simulated" />} />
      <ol className="mb-6 flex flex-wrap gap-1.5">{STEPS.map((s, i) => <li key={s} className={cn('flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px]', i === step ? 'border-accent/40 bg-accent/10 text-accent' : i < step ? 'border-border text-fg' : 'border-border text-subtle')}>{i < step ? <Check className="h-3 w-3" /> : <span>{i + 1}</span>}{s}</li>)}</ol>
      <Card className="p-5">
        {step === 0 && <div className="space-y-4"><Field label={cfg.scopeLabel}><Select value={account} onChange={(e) => setAccount(e.target.value)} className="w-full">{cfg.accounts.map((a) => <option key={a}>{a}</option>)}</Select></Field>
          <Field label={cfg.regionLabel}><Select value={region} onChange={(e) => setRegion(e.target.value)} className="w-full">{cfg.regions.map((a) => <option key={a}>{a}</option>)}</Select></Field>
          <div className="flex justify-end"><Button variant="primary" onClick={() => setStep(1)}>Continue</Button></div></div>}
        {step === 1 && <div className="space-y-4"><Notice tone="ok" title="Recommended: read-only access"><ShieldCheck className="mr-1 inline h-3.5 w-3.5" />{cfg.approach}</Notice>
          <CodeBlock code={cfg.code.text} lang={cfg.code.lang} title={cfg.code.title} /><p className="text-xs text-muted">{cfg.trust}</p>
          <Checkbox checked={ack} onChange={setAck} label="I understand Declan will only read inventory metadata" />
          <div className="flex justify-between"><Button onClick={() => setStep(0)}>Back</Button><Button variant="primary" disabled={!ack} onClick={() => setStep(2)}>Continue</Button></div></div>}
        {step === 2 && <div className="space-y-4"><dl className="rounded-lg border border-border px-4"><KV label={cfg.scopeLabel}>{account}</KV><KV label={cfg.regionLabel}>{region}</KV><KV label="Access">Read-only role (simulated)</KV></dl>
          <ul className="space-y-2 text-[13px]">{['Assume read-only role', 'Verify required permissions', 'Test inventory API reachability'].map((t, i) => <li key={t} className="flex items-center gap-2">{checks > i ? <CheckCircle2 className="h-4 w-4 text-ok" /> : busy && checks === i ? <Loader2 className="h-4 w-4 animate-spin text-accent" /> : <span className="h-4 w-4 rounded-full border border-border" />}<span className={checks > i ? '' : 'text-muted'}>{t}</span></li>)}</ul>
          <div className="flex justify-between"><Button onClick={() => setStep(1)} disabled={busy}>Back</Button>{checks < 3 ? <Button variant="primary" onClick={connect} disabled={busy}>{busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Connect account</Button> : <Button variant="primary" onClick={discover}>Discover agents</Button>}</div></div>}
        {step === 3 && <div className="space-y-4">{!runtimes ? <div className="flex flex-col items-center gap-3 py-10"><Loader2 className="h-6 w-6 animate-spin text-accent" /><p className="text-[13px] text-muted">Listing {cfg.nativeLabel} resources in {region}…</p></div> : <>
          <p className="text-[13px]"><b>{runtimes.length}</b> {cfg.nativeLabel} resources found.</p>
          <Notice tone="warn" title="Discovery is not proof of A2A support">An inventory entry does not mean an agent speaks A2A or has a remotely callable endpoint. Declan records the native interface and the A2A interface separately.</Notice>
          <ul className="divide-y divide-border rounded-lg border border-border">{runtimes.map((r) => <li key={r.id} className="flex items-center gap-3 px-3 py-2.5 text-[13px]"><span className="min-w-0 flex-1"><span className="mono block truncate text-fg">{r.name}</span><span className="block truncate text-xs text-muted">{r.description}</span></span>{a2aBadge(r)}<Badge tone={r.status === 'READY' ? 'ok' : 'warn'}>{r.status}</Badge></li>)}</ul>
          <div className="flex justify-between"><Button onClick={() => setStep(2)}>Back</Button><Button variant="primary" onClick={() => setStep(4)}>Select agents</Button></div></>}</div>}
        {step === 4 && runtimes && <div className="space-y-4"><p className="text-[13px] text-muted">Choose the agents to import. Runtimes that are not ready or have no callable endpoint can be imported as catalog entries only.</p>
          <ul className="divide-y divide-border rounded-lg border border-border">{runtimes.map((r) => <li key={r.id} className="flex items-center gap-3 px-3 py-2.5"><Checkbox checked={picked.includes(r.id)} onChange={(v) => setPicked(v ? [...picked, r.id] : picked.filter((x) => x !== r.id))} label={<span className="mono">{r.name}</span>} /><span className="ml-auto flex gap-1.5">{!r.remoteEndpoint && <Badge tone="warn">no remote endpoint</Badge>}{a2aBadge(r)}</span></li>)}</ul>
          <div className="flex justify-between"><Button onClick={() => setStep(3)}>Back</Button><Button variant="primary" disabled={picked.length === 0} onClick={() => setStep(5)}>Preview {picked.length} selected</Button></div></div>}
        {step === 5 && <div className="space-y-4"><p className="text-[13px] text-muted">Preview of how each runtime maps into the Declan model. Provider data stays separate from the normalized agent.</p>
          {selected.map((r) => { const a = normalizeRuntime(provider, r); return (
            <div key={r.id} className="space-y-2 rounded-lg border border-border p-3"><div className="flex items-center gap-2"><span className="text-[13px] font-medium">{a.name}</span>{a2aBadge(r)}</div>
              <div className="grid gap-2 sm:grid-cols-2"><div><p className="label mb-1">Native interface</p><CodeBlock noCopy lang="json" code={JSON.stringify(a.nativeInterface, null, 2)} /></div>
                <div><p className="label mb-1">A2A interface</p>{a.a2aCompatible ? <CodeBlock noCopy lang="json" code={JSON.stringify({ url: a.endpoint, protocolVersion: '0.3.0', preferredTransport: 'JSONRPC' }, null, 2)} /> : <div className="rounded-lg border border-dashed border-border p-3 text-xs text-muted">None reported. This agent will be listed as native only.</div>}</div></div>
              {r.status !== 'READY' && <p className="text-xs text-warn">Runtime is {r.status}. Metadata is incomplete.</p>}</div>) })}
          <Notice>Imported agents start as <b>Unreviewed</b> with no owner. Set ownership and governance after import.</Notice>
          <div className="flex justify-between"><Button onClick={() => setStep(4)}>Back</Button><Button variant="primary" onClick={register}>Register {selected.length} agents</Button></div></div>}
        {step === 6 && <div className="space-y-4 text-center"><CheckCircle2 className="mx-auto h-9 w-9 text-ok" /><div><p className="text-sm font-medium">{done.length} agents registered</p><p className="mt-1 text-[13px] text-muted">They now appear in the catalog and persist in this browser.</p></div>
          <ul className="mx-auto max-w-sm divide-y divide-border rounded-lg border border-border text-left">{done.map((a) => <li key={a.id}><Link className="block px-3 py-2 text-[13px] hover:bg-raised/50" to={`/agents/${a.id}`}>{a.name}</Link></li>)}</ul>
          <div className="flex justify-center gap-2"><Button asChild><Link to={`/integrations/${id}`}>Back to integration</Link></Button><Button variant="primary" asChild><Link to="/agents">Open catalog</Link></Button></div></div>}
      </Card>
    </div>
  )
}
