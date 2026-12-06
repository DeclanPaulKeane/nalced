import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, FileJson, Cloud, GitMerge, PenLine, Upload, Loader2 } from 'lucide-react'
import type { Agent, AgentCard, AuthMechanism, DataClassification, Environment, Protocol, ProviderId, RegistrationMethod, Skill } from '@/domain/types'
import { PageHeader, Field, Input, Textarea, Select, Notice, Card, Checkbox, KV, EmptyState } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Badge, Simulated } from '@/components/ui/badge'
import { CodeBlock } from '@/components/ui/code'
import { ValidationPanel } from '@/components/agent/CardEditor'
import { buildCard } from '@/data/helpers'
import { exampleCard, validateAgentCard } from '@/lib/a2a'
import { agentRegistry } from '@/services'
import { useAgent } from '@/hooks/useData'
import { authLabel, classLabel, envLabel, providerLabel } from '@/lib/labels'
import { cn, slugify, uid, sleep } from '@/lib/utils'
import { toast } from '@/components/ui/toast'

const STEPS = ['Method', 'Metadata', 'Skills', 'Endpoint', 'Authentication', 'Ownership', 'Environment', 'Governance', 'Review'] as const
const METHODS: { id: RegistrationMethod; title: string; desc: string; icon: typeof FileJson }[] = [
  { id: 'agent-card', title: 'Import an Agent Card', desc: 'Upload, paste or fetch an A2A Agent Card.', icon: FileJson },
  { id: 'manual', title: 'Register manually', desc: 'Describe the agent with a form.', icon: PenLine },
  { id: 'cloud-connector', title: 'Cloud connector', desc: 'Discover agents from AWS or Foundry.', icon: Cloud },
  { id: 'ci-cd', title: 'CI/CD pipeline', desc: 'Register from a pipeline on every release.', icon: GitMerge },
]

interface Draft {
  name: string; description: string; longDescription: string; version: string; domain: string; framework: string; provider: ProviderId; tags: string
  skills: Skill[]; endpoint: string; a2a: boolean; protocols: Protocol[]; nativeKind: string; nativeInvocation: string
  mechanism: AuthMechanism; scopes: string; idp: string
  team: string; contact: string; email: string; slack: string
  environment: Environment; environments: Environment[]
  classification: DataClassification; humanApproval: boolean; humanNote: string
  card: AgentCard | null
}
const blank = (): Draft => ({ name: '', description: '', longDescription: '', version: '0.1.0', domain: '', framework: '', provider: 'custom-a2a', tags: '', skills: [], endpoint: '', a2a: true, protocols: ['a2a'], nativeKind: 'Custom HTTP service', nativeInvocation: 'JSON-RPC over HTTPS', mechanism: 'oauth2', scopes: '', idp: '', team: '', contact: '', email: '', slack: '', environment: 'staging', environments: ['staging'], classification: 'internal', humanApproval: false, humanNote: '', card: null })

function fromCard(c: AgentCard): Partial<Draft> {
  const sec = c.securitySchemes ? Object.values(c.securitySchemes)[0] : undefined
  const t = (sec as { type?: string } | undefined)?.type
  const mech: AuthMechanism = t === 'oauth2' ? 'oauth2' : t === 'openIdConnect' ? 'oidc' : t === 'apiKey' ? 'api-key' : t === 'mutualTLS' ? 'mtls' : 'unspecified'
  return {
    name: c.name, description: c.description, longDescription: c.description, version: c.version, endpoint: c.url, a2a: true, protocols: ['a2a'], card: c,
    skills: c.skills.map((s) => ({ id: s.id, name: s.name, description: s.description, tags: s.tags ?? [], examples: s.examples ?? [], inputModes: s.inputModes ?? c.defaultInputModes, outputModes: s.outputModes ?? c.defaultOutputModes })),
    mechanism: mech, scopes: c.security?.flatMap((r) => Object.values(r).flat()).join(', ') ?? '', idp: c.provider?.organization ?? '', team: c.provider?.organization ?? '',
  }
}

function toAgent(d: Draft, method: RegistrationMethod, existing?: Agent): Agent {
  const now = new Date().toISOString()
  const auth = { mechanism: d.mechanism, scopes: d.scopes.split(',').map((s) => s.trim()).filter(Boolean), identityProvider: d.idp || 'Not documented' }
  const skills = d.skills
  const card = d.a2a ? (d.card ? { ...d.card, name: d.name, description: d.description, version: d.version, url: d.endpoint, skills: skills.map((s) => ({ id: s.id, name: s.name, description: s.description, tags: s.tags, examples: s.examples, inputModes: s.inputModes, outputModes: s.outputModes })) } : buildCard({ name: d.name, description: d.description, endpoint: d.endpoint, version: d.version, skills, auth, org: d.team })) : null
  const id = existing?.id ?? `${slugify(d.name) || 'agent'}-${uid('x').slice(-4)}`
  return {
    id, name: d.name, description: d.description, longDescription: d.longDescription || d.description, icon: 'Bot', provider: d.provider, framework: d.framework || 'Unspecified',
    owner: d.team ? { team: d.team, contact: d.contact || d.team, email: d.email, slack: d.slack || undefined } : null,
    environment: d.environment, environments: d.environments, version: d.version,
    versions: existing?.versions ?? [{ version: d.version, releasedAt: now, notes: 'Registered in Declan' }],
    health: 'unknown', protocols: d.a2a ? ['a2a', ...d.protocols.filter((p) => p !== 'a2a')] : d.protocols.length ? d.protocols : ['native-http'], a2aCompatible: d.a2a, endpoint: d.endpoint,
    nativeInterface: { kind: d.nativeKind, identifier: d.endpoint, invocation: d.nativeInvocation }, card, skills, auth,
    governance: { approval: 'unreviewed', classification: d.classification, securityReview: d.classification === 'restricted' || d.classification === 'confidential' ? 'required' : 'pending', humanApproval: d.humanApproval, humanApprovalNote: d.humanApproval ? d.humanNote : undefined, allowedEnvironments: d.environments, policies: existing?.governance.policies ?? [], evaluations: existing?.governance.evaluations ?? [] },
    declan: { domain: d.domain || 'Unclassified', capabilities: existing?.declan.capabilities ?? [], useCases: existing?.declan.useCases ?? [], tags: d.tags.split(',').map((s) => s.trim()).filter(Boolean), deployment: { region: 'unspecified', runtime: d.nativeKind, lastDeployed: now }, gateway: { status: 'not-published' } },
    dependencies: existing?.dependencies ?? [], createdAt: existing?.createdAt ?? now, updatedAt: now, source: 'local', registeredVia: existing?.registeredVia ?? method,
  }
}

const toDraft = (a: Agent): Draft => ({
  name: a.name, description: a.description, longDescription: a.longDescription, version: a.version, domain: a.declan.domain, framework: a.framework, provider: a.provider, tags: a.declan.tags.join(', '),
  skills: a.skills, endpoint: a.endpoint, a2a: a.a2aCompatible, protocols: a.protocols, nativeKind: a.nativeInterface.kind, nativeInvocation: a.nativeInterface.invocation,
  mechanism: a.auth.mechanism, scopes: a.auth.scopes.join(', '), idp: a.auth.identityProvider, team: a.owner?.team ?? '', contact: a.owner?.contact ?? '', email: a.owner?.email ?? '', slack: a.owner?.slack ?? '',
  environment: a.environment, environments: a.environments, classification: a.governance.classification, humanApproval: a.governance.humanApproval, humanNote: a.governance.humanApprovalNote ?? '', card: a.card,
})

export function CardImport({ onCard }: { onCard: (c: AgentCard) => void }) {
  const [src, setSrc] = useState<'paste' | 'file' | 'url'>('paste')
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const parsed = useMemo(() => { if (!text.trim()) return null; try { return { v: JSON.parse(text) } } catch (e) { return { e: (e as Error).message } } }, [text])
  const result = useMemo(() => (parsed && 'v' in parsed ? validateAgentCard(parsed.v) : parsed && 'e' in parsed ? { valid: false, errors: [{ path: '$', message: `Invalid JSON: ${parsed.e}` }], warnings: [] } : null), [parsed])
  const fetchUrl = async () => {
    setErr(null); setBusy(true)
    try {
      const u = new URL(url)
      const target = /agent(-card)?\.json$/.test(u.pathname) ? u.toString() : u.origin + '/.well-known/agent-card.json'
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000)
      const r = await fetch(target, { signal: ctl.signal }); clearTimeout(t)
      if (!r.ok) throw new Error(`The server answered HTTP ${r.status}.`)
      setText(JSON.stringify(await r.json(), null, 2)); setSrc('paste')
    } catch (e) {
      const m = (e as Error).name === 'AbortError' ? 'The request timed out after 8 seconds.' : e instanceof TypeError && /URL/i.test(e.message) ? 'Enter a full URL such as https://agent.example.com.' : 'The browser could not fetch the card. This is usually CORS (the server does not allow requests from this site) or a network error.'
      setErr(m)
    } finally { setBusy(false) }
  }
  const mock = async () => { setBusy(true); setErr(null); await sleep(700); setText(JSON.stringify(exampleCard(), null, 2)); setSrc('paste'); setBusy(false); toast('Loaded a mock discovered card', 'info') }
  return (
    <div className="space-y-4">
      <div className="flex gap-2">{(['paste', 'file', 'url'] as const).map((s) => <Button key={s} size="sm" variant={src === s ? 'primary' : 'secondary'} onClick={() => setSrc(s)}>{{ paste: 'Paste JSON', file: 'Upload file', url: 'From URL' }[s]}</Button>)}</div>
      {src === 'file' && (
        <div>
          <input ref={file} type="file" accept="application/json,.json" className="sr-only" aria-label="Agent Card file" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; if (f.size > 1_000_000) { setErr('File is larger than 1 MB.'); return } setText(await f.text()); setSrc('paste'); setErr(null) }} />
          <button onClick={() => file.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-lg border border-dashed border-border py-10 text-muted hover:border-accent/50 hover:text-fg"><Upload className="h-5 w-5" /><span className="text-[13px]">Choose a .json Agent Card</span></button>
        </div>
      )}
      {src === 'url' && (
        <div className="space-y-3">
          <Field label="Agent Card URL" hint="Either the card URL or the agent origin. Declan appends /.well-known/agent-card.json."><Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://agent.example.com" /></Field>
          <div className="flex gap-2"><Button variant="primary" disabled={!url || busy} onClick={fetchUrl}>{busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Fetch card</Button><Button onClick={mock} disabled={busy}>Use mock discovery <Simulated /></Button></div>
        </div>
      )}
      {err && <Notice tone="bad" title="Could not fetch the card">{err} Use <b>Paste JSON</b>, <b>Upload file</b> or <b>mock discovery</b> instead.</Notice>}
      {src === 'paste' && (<>
        <div className="flex items-center justify-between"><span className="text-xs text-muted">Agent Card JSON</span><button className="text-xs text-accent hover:underline" onClick={() => setText(JSON.stringify(exampleCard(), null, 2))}>Load example</button></div>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} className="mono min-h-[260px]" aria-label="Agent Card JSON" placeholder='{ "protocolVersion": "0.3.0", "name": "…" }' />
        {result && <ValidationPanel result={result} />}
        <Button variant="primary" disabled={!result?.valid} onClick={() => onCard((parsed as { v: AgentCard }).v)}>Use this card</Button>
      </>)}
    </div>
  )
}

export default function Register() {
  const { id } = useParams()
  const editing = useAgent(id)
  const nav = useNavigate()
  const isEdit = !!id
  const [step, setStep] = useState(isEdit ? 1 : 0)
  const [method, setMethod] = useState<RegistrationMethod>('manual')
  const [d, setD] = useState<Draft>(() => blank())
  const [cardLoaded, setCardLoaded] = useState(false)
  const [touched, setTouched] = useState(false)
  useEffect(() => { if (editing) setD(toDraft(editing)) }, [editing?.id])
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }))

  if (isEdit && (!editing || editing.source !== 'local')) return <EmptyState icon={PenLine} title="This agent cannot be edited" description="Only agents you registered in this browser can be edited." action={<Button asChild><Link to="/agents">Back to catalog</Link></Button>} />

  const errors: Record<number, string[]> = {
    1: [!d.name.trim() && 'Name is required', !d.description.trim() && 'Description is required', !/^\d+\.\d+\.\d+/.test(d.version) && 'Version must look like 1.2.3'].filter(Boolean) as string[],
    2: [d.skills.length === 0 && 'Add at least one skill', d.skills.some((s) => !s.id || !s.name) && 'Each skill needs an id and a name', new Set(d.skills.map((s) => s.id)).size !== d.skills.length && 'Skill ids must be unique'].filter(Boolean) as string[],
    3: [!/^https?:\/\//.test(d.endpoint) && 'Enter an absolute http(s) endpoint URL'].filter(Boolean) as string[],
    5: [],
  }
  const stepErrors = errors[step] ?? []
  const next = () => { setTouched(true); if (stepErrors.length) return; setTouched(false); setStep((s) => s + 1) }
  const finish = () => {
    const agent = toAgent(d, method, editing)
    if (isEdit && editing) { agentRegistry.update(editing.id, agent); toast(`Updated ${agent.name}`); nav(`/agents/${editing.id}`) }
    else { agentRegistry.create(agent); toast(`Registered ${agent.name}`); nav(`/agents/${agent.id}`) }
  }
  const addSkill = () => set('skills', [...d.skills, { id: '', name: '', description: '', tags: [], examples: [], inputModes: ['text/plain'], outputModes: ['text/plain'] }])
  const upd = (i: number, p: Partial<Skill>) => set('skills', d.skills.map((s, j) => (j === i ? { ...s, ...p } : s)))
  const toggleEnv = (e: Environment, v: boolean) => set('environments', v ? [...new Set([...d.environments, e])] : d.environments.filter((x) => x !== e))

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={isEdit ? `Edit ${editing?.name}` : 'Register an agent'} description={isEdit ? 'Changes are saved in this browser.' : 'Add an agent to the catalog. Registrations persist in this browser.'} />
      <ol className="mb-6 flex flex-wrap gap-1.5" aria-label="Progress">
        {STEPS.map((s, i) => (i === 0 && isEdit ? null : <li key={s}><button disabled={i > step} onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined}
          className={cn('flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px]', i === step ? 'border-accent/40 bg-accent/10 text-accent' : i < step ? 'border-border text-fg' : 'border-border text-subtle')}>{i < step ? <Check className="h-3 w-3" /> : <span>{i + 1}</span>}{s}</button></li>))}
      </ol>
      <Card className="p-5">
        {step === 0 && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">{METHODS.map((m) => (
              <button key={m.id} onClick={() => { setMethod(m.id); if (m.id === 'cloud-connector') nav('/integrations'); else if (m.id === 'manual') setStep(1) }}
                className={cn('flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors hover:border-accent/40', method === m.id ? 'border-accent/50 bg-accent/5' : 'border-border')}>
                <m.icon className="h-4 w-4 text-accent" /><span className="text-[13px] font-medium">{m.title}</span><span className="text-xs text-muted">{m.desc}</span></button>))}</div>
            {method === 'agent-card' && !cardLoaded && <CardImport onCard={(c) => { setD({ ...blank(), ...fromCard(c) }); setCardLoaded(true); setStep(1); toast('Agent Card imported') }} />}
            {method === 'ci-cd' && (
              <div className="space-y-3"><Notice>Register from CI so the catalog always matches what you deploy. This snippet is illustrative; Declan has no backend to receive it in this prototype.</Notice>
                <CodeBlock lang="yaml" title=".github/workflows/register-agent.yml" code={`name: Register agent\non:\n  push:\n    branches: [main]\njobs:\n  register:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Validate Agent Card\n        run: npx a2a-card-validate .well-known/agent-card.json   # illustrative\n      - name: Register with Declan\n        run: |\n          curl -X PUT "$DECLAN_URL/v1/agents" \\\n            -H "Authorization: Bearer $DECLAN_TOKEN" \\\n            -H "Content-Type: application/json" \\\n            -d @.well-known/agent-card.json`} />
                <div className="flex gap-2"><Button variant="primary" onClick={() => { setMethod('ci-cd'); setStep(1) }}>Continue with form (simulate a CI registration)</Button></div></div>
            )}
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Name" error={touched && !d.name.trim() ? 'Required' : undefined}><Input value={d.name} onChange={(e) => set('name', e.target.value)} autoFocus /></Field><Field label="Version" error={touched && !/^\d+\.\d+\.\d+/.test(d.version) ? 'Use semantic versioning, such as 1.0.0' : undefined}><Input value={d.version} onChange={(e) => set('version', e.target.value)} /></Field></div>
            <Field label="Short description" error={touched && !d.description.trim() ? 'Required' : undefined}><Textarea value={d.description} onChange={(e) => set('description', e.target.value)} /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Provider"><Select value={d.provider} onChange={(e) => set('provider', e.target.value as ProviderId)} className="w-full">{Object.entries(providerLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
              <Field label="Framework"><Input value={d.framework} onChange={(e) => set('framework', e.target.value)} placeholder="LangGraph" /></Field>
              <Field label="Business domain"><Input value={d.domain} onChange={(e) => set('domain', e.target.value)} placeholder="Finance" /></Field>
            </div>
            <Field label="Tags" hint="Comma separated. Used by discovery."><Input value={d.tags} onChange={(e) => set('tags', e.target.value)} /></Field>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            {d.skills.map((s, i) => (
              <div key={i} className="space-y-3 rounded-lg border border-border p-3">
                <div className="grid gap-3 sm:grid-cols-[140px_1fr]"><Field label="Skill id"><Input value={s.id} onChange={(e) => upd(i, { id: slugify(e.target.value) })} /></Field><Field label="Name"><Input value={s.name} onChange={(e) => upd(i, { name: e.target.value })} /></Field></div>
                <Field label="Description"><Input value={s.description} onChange={(e) => upd(i, { description: e.target.value })} /></Field>
                <div className="grid gap-3 sm:grid-cols-2"><Field label="Tags (comma separated)"><Input value={s.tags.join(', ')} onChange={(e) => upd(i, { tags: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} /></Field><Field label="Example prompt"><Input value={s.examples[0] ?? ''} onChange={(e) => upd(i, { examples: e.target.value ? [e.target.value] : [] })} /></Field></div>
                <button className="text-xs text-bad hover:underline" onClick={() => set('skills', d.skills.filter((_, j) => j !== i))}>Remove skill</button>
              </div>))}
            <Button onClick={addSkill}>Add skill</Button>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-4">
            <label className="flex items-center justify-between rounded-md border border-border px-3 py-2.5 text-[13px]"><span>This agent exposes an A2A interface<span className="block text-xs text-muted">Turn off for native-only agents. Declan keeps the native interface separate.</span></span><input type="checkbox" checked={d.a2a} onChange={(e) => { set('a2a', e.target.checked); set('protocols', e.target.checked ? ['a2a'] : ['native-http']) }} className="h-4 w-4 accent-[hsl(var(--accent))]" /></label>
            <Field label={d.a2a ? 'A2A endpoint URL' : 'Native invocation URL'} error={touched && stepErrors.length ? stepErrors[0] : undefined}><Input value={d.endpoint} onChange={(e) => set('endpoint', e.target.value)} placeholder="https://agents.example.com/my-agent/a2a" /></Field>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Native interface kind"><Input value={d.nativeKind} onChange={(e) => set('nativeKind', e.target.value)} /></Field><Field label="Native invocation"><Input value={d.nativeInvocation} onChange={(e) => set('nativeInvocation', e.target.value)} /></Field></div>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Mechanism"><Select value={d.mechanism} onChange={(e) => set('mechanism', e.target.value as AuthMechanism)} className="w-full">{Object.entries(authLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field><Field label="Identity provider"><Input value={d.idp} onChange={(e) => set('idp', e.target.value)} placeholder="Okta" /></Field></div>
            <Field label="Scopes" hint="Comma separated."><Input value={d.scopes} onChange={(e) => set('scopes', e.target.value)} placeholder="reports.read, reports.run" /></Field>
            {d.mechanism === 'unspecified' && <Notice tone="warn">Registering without authentication metadata flags the agent in governance.</Notice>}
            <Notice>Do not enter secrets. Declan stores how callers authenticate, never credentials.</Notice>
          </div>
        )}
        {step === 5 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Owning team"><Input value={d.team} onChange={(e) => set('team', e.target.value)} /></Field><Field label="Contact"><Input value={d.contact} onChange={(e) => set('contact', e.target.value)} /></Field><Field label="Email"><Input type="email" value={d.email} onChange={(e) => set('email', e.target.value)} /></Field><Field label="Slack channel"><Input value={d.slack} onChange={(e) => set('slack', e.target.value)} placeholder="#team" /></Field></div>
            {!d.team.trim() && <Notice tone="warn">No owner entered. The agent will be flagged as missing ownership.</Notice>}
          </div>
        )}
        {step === 6 && (
          <div className="space-y-4">
            <Field label="Primary environment"><Select value={d.environment} onChange={(e) => { const v = e.target.value as Environment; set('environment', v); if (!d.environments.includes(v)) set('environments', [...d.environments, v]) }} className="w-full">{Object.entries(envLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
            <div><p className="mb-2 text-xs font-medium text-muted">Deployed in</p><div className="flex flex-wrap gap-4">{(Object.keys(envLabel) as Environment[]).map((e) => <Checkbox key={e} checked={d.environments.includes(e)} onChange={(v) => toggleEnv(e, v)} label={envLabel[e]} />)}</div></div>
          </div>
        )}
        {step === 7 && (
          <div className="space-y-4">
            <Field label="Data classification"><Select value={d.classification} onChange={(e) => set('classification', e.target.value as DataClassification)} className="w-full">{Object.entries(classLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
            <Checkbox checked={d.humanApproval} onChange={(v) => set('humanApproval', v)} label="Requires human approval for sensitive actions" />
            {d.humanApproval && <Field label="Approval details"><Input value={d.humanNote} onChange={(e) => set('humanNote', e.target.value)} /></Field>}
            <Notice>New registrations start as <Badge tone="warn">Unreviewed</Badge>. A reviewer approves them from governance.</Notice>
          </div>
        )}
        {step === 8 && (
          <div className="space-y-4">
            <dl className="rounded-lg border border-border px-4">
              <KV label="Name">{d.name}</KV><KV label="Version">{d.version}</KV><KV label="Provider">{providerLabel[d.provider]}</KV><KV label="Skills">{d.skills.length}</KV><KV label="Endpoint" mono>{d.endpoint}</KV>
              <KV label="A2A">{d.a2a ? 'Yes' : 'Native only'}</KV><KV label="Authentication">{authLabel[d.mechanism]}</KV><KV label="Owner">{d.team || <span className="text-bad">None</span>}</KV><KV label="Environments">{d.environments.map((e) => envLabel[e]).join(', ')}</KV><KV label="Classification">{classLabel[d.classification]}</KV>
            </dl>
            {d.a2a && <CodeBlock code={JSON.stringify(toAgent(d, method, editing).card, null, 2)} lang="json" title="Resulting Agent Card" maxHeight={260} />}
          </div>
        )}
        {touched && stepErrors.length > 0 && step !== 3 && <Notice tone="bad" className="mt-4" title="Fix these to continue">{stepErrors.join('. ')}.</Notice>}
        {step > 0 && (
          <div className="mt-6 flex justify-between border-t border-border pt-4">
            <Button onClick={() => (step === 1 && !isEdit ? setStep(0) : setStep(step - 1))} disabled={isEdit && step === 1}>Back</Button>
            {step < 8 ? <Button variant="primary" onClick={next}>Continue</Button> : <Button variant="primary" onClick={finish}>{isEdit ? 'Save changes' : 'Register agent'}</Button>}
          </div>
        )}
      </Card>
    </div>
  )
}
