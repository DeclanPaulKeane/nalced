import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bot, CheckCircle2, Loader2, Play } from 'lucide-react'
import { PageHeader, Card, CardHeader, Notice, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Badge, Simulated } from '@/components/ui/badge'
import { CodeBlock } from '@/components/ui/code'
import { useAgents } from '@/hooks/useData'
import { searchAgents } from '@/lib/search'
import { sleep } from '@/lib/utils'

const ops = [
  { name: 'search_agents', desc: 'Find agents by natural-language intent and optional filters.', req: { query: 'analyse financial data', filters: { protocol: ['a2a'], approval: ['approved'], environment: ['production'] }, limit: 3 }, res: (r: unknown) => r },
  { name: 'get_agent_details', desc: 'Return the normalized record for one agent.', req: { agent_id: 'financial-analysis' } },
  { name: 'get_agent_capabilities', desc: 'Return skills, modes and the A2A capabilities object.', req: { agent_id: 'financial-analysis' } },
  { name: 'get_agent_connection', desc: 'Return how to connect: endpoint, transport, auth and gateway route.', req: { agent_id: 'financial-analysis', environment: 'production' } },
  { name: 'request_agent_access', desc: 'Open an access request on behalf of the calling agent identity.', req: { agent_id: 'financial-analysis', permissions: ['finance.read'], justification: 'Orchestrator needs margin analysis for the CFO brief.' } },
] as const

export default function Developers() {
  const agents = useAgents()
  const find = (id: string) => agents.find((a) => a.id === id)!
  const sample = (name: string) => {
    const a = find('financial-analysis')
    switch (name) {
      case 'search_agents': return { results: searchAgents(agents.filter((x) => x.a2aCompatible && x.governance.approval === 'approved'), 'analyse financial data').slice(0, 3).map((h) => ({ agent_id: h.agent.id, name: h.agent.name, score: Number(h.score.toFixed(1)), skills: h.agent.skills.map((s) => s.id), health: h.agent.health })), note: 'Ranking is keyword and synonym based in this prototype.' }
      case 'get_agent_details': return { agent_id: a.id, name: a.name, version: a.version, provider: a.provider, owner: a.owner, health: a.health, governance: { approval: a.governance.approval, classification: a.governance.classification } }
      case 'get_agent_capabilities': return { agent_id: a.id, a2a: { protocolVersion: a.card?.protocolVersion, capabilities: a.card?.capabilities }, skills: a.skills.map((s) => ({ id: s.id, name: s.name, inputModes: s.inputModes, outputModes: s.outputModes })) }
      case 'get_agent_connection': return { agent_id: a.id, preferred: { url: a.declan.gateway.managedEndpoint, transport: 'JSONRPC', via: 'gateway' }, direct: { url: a.endpoint }, auth: { type: a.auth.mechanism, identity_provider: a.auth.identityProvider, scopes: a.auth.scopes }, agent_card_url: a.endpoint.replace(/\/a2a.*$/, '') + '/.well-known/agent-card.json' }
      default: return { request_id: 'ar-2041', status: 'pending', next: 'An admin reviews the request in Declan. Declan does not issue credentials; your identity provider does.' }
    }
  }
  const [step, setStep] = useState(-1)
  const [running, setRunning] = useState(false)
  const timer = useRef(false)
  useEffect(() => () => { timer.current = true }, [])
  const run = async () => { setRunning(true); setStep(0); for (let i = 1; i <= 6; i++) { await sleep(900); if (timer.current) return; setStep(i) } setRunning(false) }
  const fin = searchAgents(agents.filter((x) => x.a2aCompatible), 'financial analysis')[0]?.agent
  const sales = searchAgents(agents.filter((x) => x.a2aCompatible), 'sales account pipeline')[0]?.agent
  const log = [
    { t: 'Orchestrator', m: 'User asks: "How is EMEA revenue tracking and which big deals are at risk?" Plan: needs a finance agent and a sales agent.' },
    { t: 'search_agents', m: `query="analyse financial data" → ${fin?.name} (score ${searchAgents(agents.filter((x) => x.a2aCompatible), 'financial analysis')[0]?.score.toFixed(1)})` },
    { t: 'search_agents', m: `query="pipeline risk for accounts" → ${sales?.name} (health: ${sales?.health})` },
    { t: 'get_agent_capabilities', m: `${fin?.name}: skills ${fin?.skills.map((s) => s.id).join(', ')}; streaming=${fin?.card?.capabilities.streaming}` },
    { t: 'get_agent_connection', m: `${fin?.name}: A2A over gateway, OAuth 2.0, scope ${fin?.auth.scopes[0]}. ${sales?.name}: ${sales?.health === 'degraded' ? 'degraded, will retry with backoff' : 'ok'}` },
    { t: 'Orchestrator', m: 'Obtains tokens from the identity provider, then delegates two A2A tasks through the gateway in parallel.' },
  ]
  return (
    <div>
      <PageHeader title="Machine Discovery" description="How other agents can discover and connect to agents programmatically through Declan." />
      <Notice tone="warn" className="mb-5" title="Proposed interfaces"><b>These APIs and MCP tools are proposals. Declan has no backend, so none of these endpoints exist.</b> The responses below are computed in your browser from the demo dataset to show the intended shape.</Notice>
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card><CardHeader title="REST (proposed)" /><div className="p-4"><CodeBlock lang="bash" title="bash" code={`GET  /v1/agents/search?q=analyse+financial+data&protocol=a2a\nGET  /v1/agents/{agent_id}\nGET  /v1/agents/{agent_id}/capabilities\nGET  /v1/agents/{agent_id}/connection\nPOST /v1/agents/{agent_id}/access-requests`} /></div></Card>
        <Card><CardHeader title="MCP server (proposed)" /><div className="p-4"><CodeBlock lang="json" title="mcp client configuration" code={JSON.stringify({ mcpServers: { declan: { type: 'http', url: 'https://mcp.agentdeclan.com/v1 (proposed, not live)', headers: { Authorization: 'Bearer ${DECLAN_TOKEN}' } } } }, null, 2)} /></div></Card>
      </div>
      <h2 className="mb-3 text-sm font-medium">Operations</h2>
      <Tabs defaultValue="search_agents"><TabsList>{ops.map((o) => <TabsTrigger key={o.name} value={o.name}><span className="mono">{o.name}</span></TabsTrigger>)}</TabsList>
        {ops.map((o) => <TabsContent key={o.name} value={o.name}><p className="mb-3 text-[13px] text-muted">{o.desc}</p><div className="grid gap-3 lg:grid-cols-2"><CodeBlock lang="json" title="Request" code={JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: o.name, arguments: o.req } }, null, 2)} /><CodeBlock lang="json" title="Response (computed from demo data)" code={JSON.stringify(sample(o.name), null, 2)} maxHeight={360} /></div></TabsContent>)}
      </Tabs>
      <Card className="mt-8"><CardHeader title="Orchestrator demo" description="A simulated orchestrator discovers a finance agent and a sales agent, then decides how to connect." actions={<div className="flex items-center gap-2"><Simulated /><Button variant="primary" size="sm" onClick={run} disabled={running}>{running ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3" />}{step >= 6 ? 'Run again' : 'Run'}</Button></div>} />
        <ol className="space-y-2 p-4">{step < 0 && <li className="text-[13px] text-muted">Press Run to step through the discovery flow.</li>}
          {log.slice(0, Math.max(0, step)).map((l, i) => <li key={i} className="flex items-start gap-3 text-[13px]"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ok" /><span><Badge tone={l.t === 'Orchestrator' ? 'accent' : 'neutral'}>{l.t}</Badge> <span className="text-muted">{l.m}</span></span></li>)}
          {running && step < 6 && <li className="flex items-center gap-3 text-xs text-subtle"><Loader2 className="h-3.5 w-3.5 animate-spin" />Working…</li>}</ol>
        {step >= 6 && <p className="border-t border-border px-4 py-3 text-xs text-muted"><Bot className="mr-1 inline h-3.5 w-3.5" />Try the real UI equivalent in <Link to="/discover?q=financial+analysis" className="text-accent hover:underline">Discover</Link>.</p>}</Card>
    </div>
  )
}
