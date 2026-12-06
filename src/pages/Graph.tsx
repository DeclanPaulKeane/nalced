import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Maximize2, Search, ArrowDownToLine, ArrowUpFromLine, AlertTriangle } from 'lucide-react'
import { PageHeader, Input, Select, Card, Notice } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Badge, HealthBadge } from '@/components/ui/badge'
import { GraphView, kindList } from '@/components/graph/GraphView'
import { buildGraph, traverse, type NodeKind } from '@/lib/graph'
import { useAgents } from '@/hooks/useData'
import { providerLabel, kindLabel, envLabel } from '@/lib/labels'
import { cn } from '@/lib/utils'

export default function Graph() {
  const agents = useAgents()
  const [q, setQ] = useState('')
  const [provider, setProvider] = useState('all')
  const [env, setEnv] = useState('all')
  const [kinds, setKinds] = useState<Set<NodeKind>>(new Set(kindList.map((k) => k.kind)))
  const [sel, setSel] = useState<string | null>('enterprise-orchestrator')
  const [fit, setFit] = useState(0)

  const filtered = useMemo(() => agents.filter((a) => (provider === 'all' || a.provider === provider) && (env === 'all' || a.environments.includes(env as 'production'))), [agents, provider, env])
  const { nodes, edges } = useMemo(() => {
    const g = buildGraph(filtered)
    const ns = g.nodes.filter((n) => kinds.has(n.kind))
    const ids = new Set(ns.map((n) => n.id))
    return { nodes: ns, edges: g.edges.filter((e) => ids.has(e.source) && ids.has(e.target)) }
  }, [filtered, kinds])
  const node = nodes.find((n) => n.id === sel)
  const down = useMemo(() => (sel ? traverse(edges, sel, 'down') : new Set<string>()), [edges, sel])
  const up = useMemo(() => (sel ? traverse(edges, sel, 'up') : new Set<string>()), [edges, sel])
  const matches = useMemo(() => (q.trim() ? new Set(nodes.filter((n) => (n.label + ' ' + n.sub).toLowerCase().includes(q.toLowerCase())).map((n) => n.id)) : null), [nodes, q])
  const highlight = sel && node ? new Set([sel, ...down, ...up]) : matches
  const label = (id: string) => nodes.find((n) => n.id === id)
  const upAgents = [...up].map(label).filter((n) => n?.kind === 'agent')
  const toggleKind = (k: NodeKind) => setKinds((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n })
  const directUp = edges.filter((e) => e.target === sel), directDown = edges.filter((e) => e.source === sel)

  return (
    <div>
      <PageHeader title="Dependency Graph" description="How agents, MCP servers, APIs, models, data sources and gateways connect. Select a node to trace upstream and downstream." />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-[240px]"><Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-subtle" /><Input className="pl-8" placeholder="Search nodes" value={q} onChange={(e) => { setQ(e.target.value); setSel(null) }} aria-label="Search nodes" /></div>
        <Select value={provider} onChange={(e) => setProvider(e.target.value)} aria-label="Provider"><option value="all">All providers</option>{Object.entries(providerLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        <Select value={env} onChange={(e) => setEnv(e.target.value)} aria-label="Environment"><option value="all">All environments</option>{Object.entries(envLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        <div className="flex flex-wrap gap-1">{kindList.map((k) => <button key={k.kind} onClick={() => toggleKind(k.kind)} aria-pressed={kinds.has(k.kind)} className={cn('flex h-8 items-center gap-1.5 rounded-md border px-2 text-xs', kinds.has(k.kind) ? 'border-border bg-raised text-fg' : 'border-border text-subtle line-through')}><k.icon className="h-3 w-3" />{k.label}</button>)}</div>
        <Button className="ml-auto" onClick={() => setFit((f) => f + 1)}><Maximize2 className="h-3.5 w-3.5" />Fit to view</Button>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          {nodes.length === 0 ? <div className="grid h-[560px] place-items-center text-sm text-muted">No nodes match the current filters.</div> :
            <GraphView nodes={nodes} edges={edges} selectedId={sel} onSelect={setSel} highlight={highlight} fitKey={`${fit}-${provider}-${env}-${kinds.size}`} height="calc(100vh - 270px)" />}
          <div className="flex flex-wrap items-center gap-4 border-t border-border px-3 py-2 text-[11.5px] text-muted"><span className="flex items-center gap-2"><span className="h-px w-6 bg-subtle" />Declared or both</span><span className="flex items-center gap-2"><span className="h-px w-6 border-t border-dashed border-subtle" />Observed only (simulated traffic)</span><span className="ml-auto">{nodes.length} nodes · {edges.length} edges</span></div>
        </div>
        <Card className="h-fit">
          {!node ? <div className="p-4 text-[13px] text-muted"><p className="font-medium text-fg">Select a node</p><p className="mt-1">See what it depends on, what depends on it, and the potential blast radius of a change.</p>{matches && <p className="mt-3 text-xs">{matches.size} matching {matches.size === 1 ? 'node' : 'nodes'} highlighted.</p>}</div> : (
            <div className="divide-y divide-border">
              <div className="p-4"><div className="flex items-center gap-2"><Badge tone="accent">{kindLabel[node.kind]}</Badge>{node.agent && <HealthBadge health={node.agent.health} />}</div>
                <h3 className="mt-2 text-sm font-medium">{node.label}</h3><p className="mt-1 text-xs text-muted">{node.agent?.description ?? node.mcp?.description ?? node.resource?.detail}</p>
                {node.agent && <Button size="sm" className="mt-3" asChild><Link to={`/agents/${node.agent.id}`}>Open agent</Link></Button>}{node.mcp && <Button size="sm" className="mt-3" asChild><Link to={`/mcp/${node.mcp.id}`}>Open server</Link></Button>}</div>
              <div className="p-4"><p className="mb-2 flex items-center gap-1.5 text-xs font-medium"><AlertTriangle className="h-3.5 w-3.5 text-warn" />Blast radius</p>
                <p className="text-[13px] text-muted">A change to this node can reach <b className="text-fg">{upAgents.length}</b> agent{upAgents.length === 1 ? '' : 's'} through {up.size} upstream node{up.size === 1 ? '' : 's'}.</p>
                {upAgents.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{upAgents.map((n) => <button key={n!.id} onClick={() => setSel(n!.id)} className="rounded border border-border px-1.5 py-0.5 text-[11.5px] hover:border-accent/40">{n!.label}</button>)}</div>}</div>
              <div className="p-4"><p className="mb-2 flex items-center gap-1.5 text-xs font-medium"><ArrowUpFromLine className="h-3.5 w-3.5" />Upstream · uses this ({directUp.length})</p>
                {directUp.length === 0 ? <p className="text-xs text-subtle">Nothing depends on this node.</p> : directUp.map((e) => <button key={e.id} onClick={() => setSel(e.source)} className="flex w-full items-center justify-between py-1 text-left text-[13px] hover:text-accent"><span className="truncate">{label(e.source)?.label}</span><span className="text-[11px] text-subtle">{e.relation}</span></button>)}</div>
              <div className="p-4"><p className="mb-2 flex items-center gap-1.5 text-xs font-medium"><ArrowDownToLine className="h-3.5 w-3.5" />Downstream · depends on ({directDown.length})</p>
                {directDown.length === 0 ? <p className="text-xs text-subtle">No dependencies.</p> : directDown.map((e) => <button key={e.id} onClick={() => setSel(e.target)} className="flex w-full items-center justify-between gap-2 py-1 text-left text-[13px] hover:text-accent"><span className="truncate">{label(e.target)?.label}</span><Badge tone={e.origin === 'declared' ? 'neutral' : e.origin === 'both' ? 'ok' : 'warn'}>{e.origin}</Badge></button>)}</div>
            </div>)}
        </Card>
      </div>
      <Notice className="mt-4">Observed edges come from generated demo traffic. A real deployment would build them from gateway and tracing data.</Notice>
    </div>
  )
}
