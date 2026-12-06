import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDownToLine, ArrowUpFromLine, CheckCircle2, ExternalLink, Play, Rocket, ShieldCheck, XCircle } from 'lucide-react'
import type { Agent } from '@/domain/types'
import { Badge, ApprovalBadge, ReviewBadge, HealthBadge, Simulated } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, KV, Notice, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/primitives'
import { CodeBlock } from '@/components/ui/code'
import { CardEditor } from '@/components/agent/CardEditor'
import { Chat } from '@/components/agent/Chat'
import { GatewayPublishDialog } from '@/components/agent/GatewayPublish'
import { GraphView } from '@/components/graph/GraphView'
import { buildGraph, traverse } from '@/lib/graph'
import { kindList } from '@/components/graph/GraphView'
import { agentRegistry } from '@/services'
import { useStore } from '@/state/store'
import { authLabel, classLabel, envLabel, protocolLabel, providerLabel } from '@/lib/labels'
import { draftCardFor, A2A_VERSION, A2A_SPEC_URL } from '@/lib/a2a'
import { fmtDate, timeAgo } from '@/lib/utils'
import { mcpRegistry } from '@/services'
import { resourceById } from '@/data/resources'
import { useAgents } from '@/hooks/useData'

export function OverviewTab({ agent }: { agent: Agent }) {
  const o = agent.owner
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <Card><CardHeader title="About" /><div className="space-y-3 p-4 text-[13px] leading-relaxed text-muted"><p>{agent.longDescription}</p></div></Card>
        <Card><CardHeader title="Business use cases" /><ul className="divide-y divide-border/60">{agent.declan.useCases.map((u) => <li key={u} className="flex gap-2.5 px-4 py-2.5 text-[13px]"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />{u}</li>)}</ul></Card>
        <Card><CardHeader title="Capabilities" description="Business-level categories used for discovery" /><div className="flex flex-wrap gap-1.5 p-4">{agent.declan.capabilities.map((c) => <Link key={c} to={`/discover`}><Badge tone="accent">{c}</Badge></Link>)}{agent.declan.tags.slice(0, 8).map((t) => <Badge key={t}>{t}</Badge>)}</div></Card>
      </div>
      <div className="space-y-4">
        <Card><CardHeader title="Ownership" /><dl className="px-4 py-1">
          {o ? <><KV label="Team">{o.team}</KV><KV label="Contact">{o.contact}</KV>{o.email && <KV label="Email"><a className="text-accent hover:underline" href={`mailto:${o.email}`}>{o.email}</a></KV>}{o.slack && <KV label="Slack">{o.slack}</KV>}</> : <p className="py-3 text-[13px] text-bad">No owner is recorded. <Link to="/governance" className="underline">See governance</Link>.</p>}
        </dl></Card>
        <Card><CardHeader title="Protocols and media" /><dl className="px-4 py-1">
          <KV label="Protocols"><span className="flex flex-wrap justify-end gap-1">{agent.protocols.map((p) => <Badge key={p} tone={p === 'a2a' ? 'accent' : 'neutral'}>{protocolLabel[p]}</Badge>)}</span></KV>
          <KV label="A2A">{agent.a2aCompatible ? `Yes, ${A2A_VERSION}` : 'Not exposed'}</KV>
          <KV label="Input modes"><span className="mono">{[...new Set(agent.skills.flatMap((s) => s.inputModes))].join(', ')}</span></KV>
          <KV label="Output modes"><span className="mono">{[...new Set(agent.skills.flatMap((s) => s.outputModes))].join(', ')}</span></KV>
        </dl></Card>
        <Card><CardHeader title="Deployment" /><dl className="px-4 py-1">
          <KV label="Provider">{providerLabel[agent.provider]}</KV><KV label="Runtime">{agent.declan.deployment.runtime}</KV><KV label="Framework">{agent.framework}</KV><KV label="Region">{agent.declan.deployment.region}</KV>
          <KV label="Environments">{agent.environments.map((e) => envLabel[e]).join(', ')}</KV>{agent.declan.deployment.replicas && <KV label="Replicas">{agent.declan.deployment.replicas}</KV>}<KV label="Last deployed">{timeAgo(agent.declan.deployment.lastDeployed)}</KV>
        </dl></Card>
        <Card><CardHeader title="Native interface" description="Kept separate from the A2A interface" /><dl className="px-4 py-1"><KV label="Kind">{agent.nativeInterface.kind}</KV><KV label="Identifier" mono>{agent.nativeInterface.identifier}</KV><KV label="Invocation">{agent.nativeInterface.invocation}</KV></dl>
          {agent.nativeInterface.note && <p className="border-t border-border px-4 py-2.5 text-xs text-muted">{agent.nativeInterface.note}</p>}</Card>
      </div>
    </div>
  )
}

export function SkillsTab({ agent }: { agent: Agent }) {
  const nav = useNavigate()
  return (
    <div className="space-y-3">
      {agent.skills.map((s) => (
        <Card key={s.id}>
          <div className="flex flex-wrap items-start justify-between gap-3 p-4">
            <div className="min-w-0"><div className="flex items-center gap-2"><h3 className="text-sm font-medium">{s.name}</h3><span className="mono rounded border border-border bg-raised px-1.5 text-subtle">{s.id}</span></div>
              <p className="mt-1 text-[13px] text-muted">{s.description}</p>
              <div className="mt-2 flex flex-wrap gap-1">{s.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div></div>
            <Button size="sm" variant="primary" onClick={() => nav(`/agents/${agent.id}/playground?skill=${s.id}&prompt=${encodeURIComponent(s.examples[0] ?? '')}`)}><Play className="h-3 w-3" />Try skill</Button>
          </div>
          <div className="grid gap-4 border-t border-border p-4 md:grid-cols-[1fr_auto]">
            <div><p className="label mb-1.5">Example prompts</p><ul className="space-y-1">{s.examples.length ? s.examples.map((e) => <li key={e}><button onClick={() => nav(`/agents/${agent.id}/playground?skill=${s.id}&prompt=${encodeURIComponent(e)}`)} className="text-left text-[13px] text-muted hover:text-fg">“{e}”</button></li>) : <li className="text-xs text-subtle">No examples declared.</li>}</ul></div>
            <div className="space-y-1 text-xs"><p className="flex items-center gap-1.5 text-muted"><ArrowDownToLine className="h-3 w-3" />Input <span className="mono text-fg">{s.inputModes.join(', ')}</span></p><p className="flex items-center gap-1.5 text-muted"><ArrowUpFromLine className="h-3 w-3" />Output <span className="mono text-fg">{s.outputModes.join(', ')}</span></p></div>
          </div>
        </Card>
      ))}
    </div>
  )
}

function snippets(a: Agent, viaGateway: boolean) {
  const url = viaGateway && a.declan.gateway.managedEndpoint ? a.declan.gateway.managedEndpoint : a.endpoint
  const m = a.auth.mechanism
  const authHdr = m === 'oauth2' || m === 'oidc' ? 'Authorization: Bearer $DECLAN_TOKEN' : m === 'api-key' ? 'X-API-Key: $AGENT_API_KEY' : m === 'iam-sigv4' ? '(SigV4 signature)' : null
  const body = a.a2aCompatible
    ? { jsonrpc: '2.0', id: '1', method: 'message/send', params: { message: { kind: 'message', messageId: 'msg-001', role: 'user', parts: [{ kind: 'text', text: a.skills[0]?.examples[0] ?? 'Hello' }] } } }
    : { input: a.skills[0]?.examples[0] ?? 'Hello' }
  const json = JSON.stringify(body, null, 2)
  const curl = `curl -X POST '${url}' \\\n  -H 'Content-Type: application/json' \\\n${authHdr && m !== 'iam-sigv4' ? `  -H '${authHdr}' \\\n` : ''}${m === 'mtls' ? "  --cert client.crt --key client.key \\\n" : ''}${m === 'iam-sigv4' ? '  --aws-sigv4 "aws:amz:us-east-1:bedrock-agentcore" --user "$AWS_ACCESS_KEY_ID:$AWS_SECRET_ACCESS_KEY" \\\n' : ''}  -d '${JSON.stringify(body)}'`
  const hdrPy = m === 'api-key' ? '"X-API-Key": os.environ["AGENT_API_KEY"]' : '"Authorization": f"Bearer {os.environ[\'DECLAN_TOKEN\']}"'
  const py = `import os, httpx\n\nresp = httpx.post(\n    "${url}",\n    headers={"Content-Type": "application/json", ${hdrPy}},\n    json=${JSON.stringify(body)},\n    timeout=60,\n)\nresp.raise_for_status()\nprint(resp.json())`
  const hdrJs = m === 'api-key' ? "'X-API-Key': process.env.AGENT_API_KEY" : "Authorization: `Bearer ${process.env.DECLAN_TOKEN}`"
  const js = `const res = await fetch('${url}', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json', ${hdrJs} },\n  body: JSON.stringify(${json.replace(/\n/g, '\n  ')}),\n})\nif (!res.ok) throw new Error(\`HTTP \${res.status}\`)\nconsole.log(await res.json())`
  const sdk = `# pip install a2a-sdk httpx\nimport asyncio, httpx\nfrom uuid import uuid4\nfrom a2a.client import A2ACardResolver, A2AClient\nfrom a2a.types import MessageSendParams, SendMessageRequest\n\nasync def main():\n    async with httpx.AsyncClient(headers={"Authorization": "Bearer <token>"}) as http:\n        card = await A2ACardResolver(httpx_client=http, base_url="${url.replace(/\/a2a.*$/, '')}").get_agent_card()\n        client = A2AClient(httpx_client=http, agent_card=card)\n        req = SendMessageRequest(id=str(uuid4()), params=MessageSendParams(message={\n            "role": "user", "messageId": uuid4().hex,\n            "parts": [{"kind": "text", "text": "${(a.skills[0]?.examples[0] ?? 'Hello').replace(/"/g, '\\"')}"}],\n        }))\n        print((await client.send_message(req)).model_dump(mode="json", exclude_none=True))\n\nasyncio.run(main())`
  return { curl, py, js, sdk, url }
}

export function ConnectTab({ agent }: { agent: Agent }) {
  const pub = useStore((s) => s.gatewayPublications[agent.id])
  const [gw, setGw] = useState(false)
  const [via, setVia] = useState(false)
  const gwManaged = agent.declan.gateway.status === 'managed' || !!pub
  const managed = pub?.route ?? agent.declan.gateway.managedEndpoint
  const s = useMemo(() => snippets(agent, via && gwManaged), [agent, via, gwManaged])
  const a = agent.auth
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-1">
        <Card><CardHeader title="Endpoint" /><dl className="px-4 py-1">
          <KV label="Invocation URL" mono>{agent.endpoint}</KV>
          <KV label="Protocol">{agent.a2aCompatible ? `A2A ${A2A_VERSION}` : 'Native only'}</KV>
          <KV label="Transport">{agent.a2aCompatible ? 'JSON-RPC 2.0 over HTTPS' : agent.nativeInterface.invocation}</KV>
          {gwManaged && managed && <KV label="Gateway endpoint" mono>{managed}</KV>}
        </dl></Card>
        <Card><CardHeader title="Authentication" /><dl className="px-4 py-1">
          <KV label="Mechanism">{authLabel[a.mechanism]}</KV><KV label="Identity provider">{a.identityProvider}</KV>
          <KV label="Scopes">{a.scopes.length ? <span className="flex flex-wrap justify-end gap-1">{a.scopes.map((x) => <Badge key={x}>{x}</Badge>)}</span> : 'None declared'}</KV>
        </dl>{a.mechanism === 'unspecified' && <p className="border-t border-border px-4 py-2.5 text-xs text-warn">Authentication metadata is missing. Ask the owner to document it.</p>}</Card>
        <Card><CardHeader title="Gateway" actions={<Simulated />} /><div className="space-y-3 p-4">
          <div className="flex items-center justify-between text-[13px]"><span className="text-muted">Status</span>
            <Badge tone={gwManaged ? 'ok' : agent.declan.gateway.status === 'discovered' ? 'warn' : 'neutral'} dot>{gwManaged ? 'Managed' : agent.declan.gateway.status === 'discovered' ? 'Discovered, not managed' : 'Not published'}</Badge></div>
          <p className="text-xs text-muted">Declan describes and registers the agent. A gateway such as Kong enforces authentication, rate limits and access control at runtime.</p>
          <Button size="sm" onClick={() => setGw(true)}><Rocket className="h-3 w-3" />{gwManaged ? 'Update gateway route' : 'Publish to gateway'}</Button>
        </div></Card>
      </div>
      <div className="min-w-0 space-y-4 lg:col-span-2">
        {!agent.a2aCompatible && <Notice tone="warn" title="This agent has no A2A interface">Examples call its native endpoint. A native interface cannot be called by A2A clients until a gateway or wrapper exposes A2A. Cloud inventory does not guarantee A2A support.</Notice>}
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-medium">Connection instructions</h3>
          {gwManaged && <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={via} onChange={(e) => setVia(e.target.checked)} />Use gateway endpoint</label>}
        </div>
        <ol className="space-y-1 text-[13px] text-muted"><li>1. Request access and obtain credentials from <b className="text-fg">{a.identityProvider}</b>.</li><li>2. {agent.a2aCompatible ? 'Optionally fetch the Agent Card to confirm skills and security schemes.' : 'Review the native interface requirements above.'}</li><li>3. Call the endpoint with one of the examples below.</li></ol>
        <Tabs defaultValue="curl"><TabsList><TabsTrigger value="curl">cURL</TabsTrigger><TabsTrigger value="py">Python</TabsTrigger><TabsTrigger value="js">JavaScript</TabsTrigger><TabsTrigger value="sdk">A2A SDK</TabsTrigger></TabsList>
          <TabsContent value="curl"><CodeBlock code={s.curl} lang="bash" title="bash" /></TabsContent>
          <TabsContent value="py"><CodeBlock code={s.py} lang="python" title="python" /></TabsContent>
          <TabsContent value="js"><CodeBlock code={s.js} lang="js" title="javascript" /></TabsContent>
          <TabsContent value="sdk">{agent.a2aCompatible ? <CodeBlock code={s.sdk} lang="python" title="python · a2a-sdk" /> : <Notice>The A2A client SDK needs an A2A endpoint. Use the native SDK for {agent.nativeInterface.kind}, or publish an A2A facade through a gateway.</Notice>}</TabsContent>
        </Tabs>
        <p className="text-xs text-subtle">Examples are illustrative. Hosts in this demo (example.com) do not exist.</p>
      </div>
      <GatewayPublishDialog agent={agent} open={gw} onOpenChange={setGw} />
    </div>
  )
}

export function CardTab({ agent, version, versions, onVersion }: { agent: Agent; version: string; versions: string[]; onVersion: (v: string) => void }) {
  const local = agent.source === 'local'
  const card = useMemo(() => {
    const base = agent.card ?? draftCardFor(agent)
    return { ...base, version }
  }, [agent, version])
  return (
    <div className="space-y-4">
      {agent.a2aCompatible ? (
        <Notice title={`A2A Agent Card · protocol version ${agent.card?.protocolVersion ?? A2A_VERSION}`}>This is the native card as the agent publishes it, at <span className="mono text-fg">/.well-known/agent-card.json</span>. It contains only fields defined by the <a className="text-accent hover:underline" href={A2A_SPEC_URL} target="_blank" rel="noreferrer">A2A specification <ExternalLink className="inline h-3 w-3" /></a>. Enterprise metadata is shown separately below.</Notice>
      ) : (
        <Notice tone="warn" title="No native Agent Card"><b>{agent.name}</b> does not publish an A2A Agent Card. The card below is a <b>draft generated by Declan</b> that a gateway or wrapper could publish. It is not served by the agent.</Notice>
      )}
      <CardEditor card={card} filename={`${agent.id}-agent-card.json`} versions={versions} version={version} onVersion={onVersion}
        onSave={local && agent.card ? (c) => agentRegistry.update(agent.id, { card: c, name: c.name, description: c.description, endpoint: c.url }) : undefined}
        readOnlyReason={local ? (agent.card ? undefined : 'Draft cards cannot be saved.') : 'Demo agents are read-only. Edits here are a local scratch pad; download the JSON to keep them.'} />
      {version !== agent.version && <p className="text-xs text-subtle">Older versions show the current card with the version number replaced (simulated history).</p>}
      <Card><CardHeader title="Declan enterprise metadata" description="Not part of the A2A Agent Card" /><div className="p-4"><CodeBlock code={JSON.stringify({ domain: agent.declan.domain, capabilities: agent.declan.capabilities, tags: agent.declan.tags, owner: agent.owner, environments: agent.environments, governance: { approval: agent.governance.approval, classification: agent.governance.classification, securityReview: agent.governance.securityReview }, gateway: agent.declan.gateway, nativeInterface: agent.nativeInterface }, null, 2)} lang="json" title="declan-metadata.json" filename={`${agent.id}-declan-metadata.json`} /></div></Card>
    </div>
  )
}

export function PlaygroundTab({ agent, params }: { agent: Agent; params: URLSearchParams }) {
  return <Chat key={agent.id} agent={agent} initialSkill={params.get('skill') ?? undefined} initialPrompt={params.get('prompt') ?? undefined} />
}

export function DependenciesTab({ agent }: { agent: Agent }) {
  const all = useAgents()
  const [sel, setSel] = useState<string | null>(null)
  const { nodes, edges } = useMemo(() => {
    const full = buildGraph(all)
    const down = traverse(full.edges, agent.id, 'down')
    const up = new Set(full.edges.filter((e) => e.target === agent.id).map((e) => e.source))
    return buildGraph(all, new Set([agent.id, ...down, ...up]))
  }, [all, agent.id])
  const node = nodes.find((n) => n.id === sel)
  const down = edges.filter((e) => e.source === agent.id)
  const up = edges.filter((e) => e.target === agent.id)
  const nameOf = (id: string) => nodes.find((n) => n.id === id)?.label ?? id
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-2"><span className="h-px w-6 bg-subtle" />Declared</span><span className="flex items-center gap-2"><span className="h-px w-6 border-t border-dashed border-subtle" />Observed only <Simulated label="simulated traffic" /></span>
        {kindList.map((k) => <span key={k.kind} className="flex items-center gap-1.5"><k.icon className="h-3 w-3" />{k.label}</span>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="overflow-hidden rounded-lg border border-border bg-surface"><GraphView nodes={nodes} edges={edges} selectedId={sel} onSelect={setSel} height={460} fitKey={agent.id} highlight={sel ? new Set([sel, ...traverse(edges, sel, 'down'), ...traverse(edges, sel, 'up')]) : null} /></div>
        <Card className="h-fit"><CardHeader title={node ? node.label : 'Select a node'} description={node ? `${node.kind} · ${node.sub}` : 'Click a node to inspect it'} />
          <div className="space-y-3 p-4 text-[13px]">
            {!node && <><p className="text-muted">This agent depends on {down.length} {down.length === 1 ? 'resource' : 'resources'} and is used by {up.length} {up.length === 1 ? 'agent' : 'agents'}.</p>
              {down.map((e) => <p key={e.id} className="flex justify-between gap-2"><span className="truncate">{nameOf(e.target)}</span><Badge tone={e.origin === 'declared' ? 'neutral' : e.origin === 'both' ? 'ok' : 'warn'}>{e.origin}</Badge></p>)}</>}
            {node?.agent && <><HealthBadge health={node.agent.health} /><p className="text-muted">{node.agent.description}</p><Button size="sm" asChild><Link to={`/agents/${node.agent.id}`}>Open agent</Link></Button></>}
            {node?.mcp && <><p className="text-muted">{node.mcp.description}</p><p className="mono text-subtle">{node.mcp.tools.length} tools</p><Button size="sm" asChild><Link to={`/mcp/${node.mcp.id}`}>Open MCP server</Link></Button></>}
            {node?.resource && <p className="text-muted">{node.resource.detail}</p>}
            {node && (() => { const e = edges.find((x) => x.target === node.id && x.source === agent.id); return e ? <p className="border-t border-border pt-3 text-xs text-muted">Relation: <span className="text-fg">{e.relation}</span> · {e.origin === 'observed' ? 'seen only in simulated traffic, not declared' : e.origin === 'declared' ? 'declared by the owner' : 'declared and observed'}</p> : null })()}
          </div></Card>
      </div>
      <p className="text-xs text-subtle">Observed dependencies are generated demo data, not real telemetry. <Link to="/graph" className="text-accent hover:underline">Open the full graph</Link> for blast-radius analysis.</p>
    </div>
  )
}

export function GovernanceTab({ agent }: { agent: Agent }) {
  const g = agent.governance
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="space-y-4">
        <Card><CardHeader title="Status" /><dl className="px-4 py-1">
          <KV label="Approval"><ApprovalBadge status={g.approval} /></KV><KV label="Security review"><ReviewBadge status={g.securityReview} /></KV>
          <KV label="Data classification">{classLabel[g.classification]}</KV><KV label="Authentication">{authLabel[agent.auth.mechanism]}</KV>
          <KV label="Allowed environments">{g.allowedEnvironments.map((e) => envLabel[e]).join(', ')}</KV><KV label="Human approval">{g.humanApproval ? 'Required' : 'Not required'}</KV>
        </dl>{g.humanApprovalNote && <p className="border-t border-border px-4 py-2.5 text-xs text-muted">{g.humanApprovalNote}</p>}</Card>
        <Notice><ShieldCheck className="mr-1 inline h-3.5 w-3.5" /><b>Catalog governance, not enforcement.</b> These records describe intent. A gateway and identity provider enforce them at runtime.</Notice>
      </div>
      <div className="space-y-4 lg:col-span-2">
        <Card><CardHeader title="Access policies" /><ul className="divide-y divide-border/60">{g.policies.length === 0 ? <li className="p-4 text-xs text-muted">No policies recorded.</li> : g.policies.map((p) => (
          <li key={p.id} className="flex items-start gap-3 px-4 py-3"><Badge tone={p.effect === 'deny' ? 'bad' : p.effect === 'require' ? 'warn' : 'ok'}>{p.effect}</Badge><div><p className="text-[13px] font-medium">{p.name}</p><p className="text-xs text-muted">{p.detail}</p></div></li>))}</ul></Card>
        <Card><CardHeader title="Evaluation results" description="Offline evaluations recorded by the owner" actions={<Simulated label="Mock results" />} />
          {g.evaluations.length === 0 ? <p className="p-4 text-xs text-muted">No evaluations have been recorded for this agent.</p> : <ul className="divide-y divide-border/60">{g.evaluations.map((e) => {
            const pass = e.score >= e.threshold
            return <li key={e.name} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">{pass ? <CheckCircle2 className="h-4 w-4 text-ok" /> : <XCircle className="h-4 w-4 text-bad" />}<span className="flex-1">{e.name}</span><span className="mono text-muted">{e.score.toFixed(2)} / {e.threshold.toFixed(2)}</span><span className="w-16 text-right text-xs text-subtle">{timeAgo(e.ranAt)}</span></li>
          })}</ul>}</Card>
      </div>
    </div>
  )
}

export function ActivityTab({ agent }: { agent: Agent }) {
  const events = useStore((s) => s.activity)
  const reqs = useStore((s) => s.accessRequests)
  const rows = useMemo(() => {
    const own = events.filter((e) => e.subjectId === agent.id).map((e) => ({ id: e.id, at: e.at, kind: e.kind as string, actor: e.actor, message: e.message }))
    const vers = agent.versions.map((v) => ({ id: `v-${v.version}`, at: v.releasedAt, kind: 'version', actor: agent.owner?.contact ?? 'Unknown', message: `Version ${v.version}: ${v.notes}` }))
    const created = { id: 'created', at: agent.createdAt, kind: 'registration', actor: agent.owner?.contact ?? 'Unknown', message: 'Registered in Declan' }
    const ar = reqs.filter((r) => r.agentId === agent.id).map((r) => ({ id: r.id, at: r.createdAt, kind: 'access', actor: r.requester, message: `Access request (${r.status}) for ${r.permissions.join(', ') || 'default'}` }))
    const seen = new Set<string>()
    return [...own, ...vers, created, ...ar].filter((r) => (seen.has(r.message) ? false : (seen.add(r.message), true))).sort((a, b) => +new Date(b.at) - +new Date(a.at))
  }, [events, reqs, agent])
  return (
    <Card><CardHeader title="Activity" description="Version changes, registration, ownership, access and governance events" />
      <ul>{rows.map((r) => <li key={r.id} className="flex items-start gap-3 border-b border-border/60 px-4 py-2.5 text-[13px] last:border-0"><Badge>{r.kind}</Badge><span className="min-w-0 flex-1"><span className="text-muted">{r.actor}</span> · {r.message}</span><span className="shrink-0 text-xs text-subtle" title={fmtDate(r.at)}>{timeAgo(r.at)}</span></li>)}</ul></Card>
  )
}
export { resourceById, mcpRegistry }
