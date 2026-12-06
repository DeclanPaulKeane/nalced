import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronDown, Filter, LayoutGrid, List, Plus, Search, Sparkles, X } from 'lucide-react'
import { PageHeader, Select, Skeleton, EmptyState, Notice, Checkbox } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AgentTable, AgentTile, sortHits, type SortKey } from '@/components/agent/parts'
import { useScopedAgents } from '@/hooks/useScopedAgents'
import { applyFilters, facetCounts, facetDefs, activeFilterCount } from '@/lib/filters'
import { searchAgents } from '@/lib/search'
import { emptyFilters, type AgentFilters } from '@/services/types'
import { agentCategories } from '@/data/agents'
import { cn } from '@/lib/utils'

const EXAMPLES = [
  'Find an agent that can analyse financial data',
  'Find agents that can investigate Kubernetes incidents',
  'Find an agent that can search customer records',
  'Find agents that support revenue forecasting',
]

function FacetGroup({ def, agents, filters, setFilters }: { def: (typeof facetDefs)[number]; agents: ReturnType<typeof useScopedAgents>; filters: AgentFilters; setFilters: (f: AgentFilters) => void }) {
  const [open, setOpen] = useState(['provider', 'health', 'approval', 'protocol'].includes(def.key))
  const [all, setAll] = useState(false)
  const counts = facetCounts(agents, def.key)
  const shown = all ? counts : counts.slice(0, 6)
  const sel = filters[def.key]
  const toggle = (v: string) => setFilters({ ...filters, [def.key]: sel.includes(v) ? sel.filter((x) => x !== v) : [...sel, v] })
  return (
    <div className="border-b border-border py-2.5 last:border-0">
      <button className="flex w-full items-center justify-between text-xs font-medium" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>{def.label}{sel.length > 0 && <span className="ml-1.5 text-accent">{sel.length}</span>}</span>
        <ChevronDown className={cn('h-3.5 w-3.5 text-subtle transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="mt-2 space-y-1.5">
          {shown.map(([v, n]) => (
            <div key={v} className="flex items-center justify-between gap-2"><Checkbox checked={sel.includes(v)} onChange={() => toggle(v)} label={<span className="truncate text-[12.5px]">{def.display(v)}</span>} /><span className="text-[11px] text-subtle">{n}</span></div>
          ))}
          {counts.length > 6 && <button className="text-[11.5px] text-accent hover:underline" onClick={() => setAll(!all)}>{all ? 'Show less' : `Show ${counts.length - 6} more`}</button>}
        </div>
      )}
    </div>
  )
}

export default function Discover() {
  const agents = useScopedAgents()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [input, setInput] = useState(q)
  const [filters, setFilters] = useState<AgentFilters>(emptyFilters())
  const [sort, setSort] = useState<SortKey>('relevance')
  const [dir, setDir] = useState<1 | -1>(1)
  const [view, setView] = useState<'grid' | 'table'>(() => (localStorage.getItem('declan.view') as 'grid' | 'table') || 'grid')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const first = useRef(true)

  useEffect(() => { setInput(q) }, [q])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    setLoading(true)
    const t = setTimeout(() => setLoading(false), 260)
    return () => clearTimeout(t)
  }, [q])
  useEffect(() => { try { localStorage.setItem('declan.view', view) } catch { /* ignore */ } }, [view])

  const submit = (v: string) => { const n = new URLSearchParams(params); if (v.trim()) n.set('q', v.trim()); else n.delete('q'); setParams(n); setSort('relevance') }
  const filtered = useMemo(() => applyFilters(agents, filters), [agents, filters])
  const hits = useMemo(() => {
    const h = searchAgents(filtered, q)
    return q ? sortHits(h, sort === 'relevance' ? 'relevance' : sort, dir) : sortHits(h, sort === 'relevance' ? 'name' : sort, dir)
  }, [filtered, q, sort, dir])
  const nFilters = activeFilterCount(filters)
  const browsing = !q && nFilters === 0
  const featured = agents.filter((a) => a.featured && a.governance.approval !== 'deprecated')
  const recent = [...agents].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 4)
  const catCounts = agentCategories.map((c) => [c, agents.filter((a) => a.declan.capabilities.includes(c)).length] as const).filter(([, n]) => n > 0)
  const onSort = (k: SortKey) => { if (k === sort) setDir((d) => (d === 1 ? -1 : 1)); else { setSort(k); setDir(1) } }

  return (
    <div>
      <PageHeader title="Discover" description="Find an agent by describing what you need. Filter by platform, protocol, governance and more."
        actions={<Button variant="primary" asChild><Link to="/agents/new"><Plus className="h-3.5 w-3.5" />Register agent</Link></Button>} />

      <form onSubmit={(e) => { e.preventDefault(); submit(input) }} role="search" className="mb-3">
        <div className="relative">
          <Sparkles className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-accent" />
          <input value={input} onChange={(e) => setInput(e.target.value)} aria-label="Describe the agent you need"
            placeholder="Describe what you need, for example: find an agent that can analyse financial data"
            className="h-11 w-full rounded-xl border border-border bg-surface pl-11 pr-24 text-sm placeholder:text-subtle focus-visible:border-accent/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/10" />
          <div className="absolute right-2 top-1.5 flex items-center gap-1">
            {input && <button type="button" onClick={() => { setInput(''); submit('') }} className="rounded p-1 text-subtle hover:text-fg" aria-label="Clear search"><X className="h-3.5 w-3.5" /></button>}
            <Button type="submit" variant="primary" size="sm">Search</Button>
          </div>
        </div>
      </form>
      <div className="mb-5 flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-subtle">Try</span>
        {EXAMPLES.map((e) => <button key={e} onClick={() => { setInput(e); submit(e) }} className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-muted transition-colors hover:border-accent/40 hover:text-fg">{e.replace(/^Find (an )?agents? (that )?/, '')}</button>)}
      </div>
      {q && <Notice className="mb-5" title="Simulated semantic search">Results are ranked with keywords, synonyms and weighted fields (name, skills, tags, description). No embedding model or LLM is used.</Notice>}

      {browsing && (
        <div className="mb-8 space-y-8">
          <section aria-label="Capability categories">
            <h2 className="label mb-2.5">Capability categories</h2>
            <div className="flex flex-wrap gap-2">
              {catCounts.map(([c, n]) => (
                <button key={c} onClick={() => setFilters({ ...emptyFilters(), capability: [c] })} className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-[13px] transition-colors hover:border-accent/40">
                  {c}<span className="text-xs text-subtle">{n}</span>
                </button>
              ))}
            </div>
          </section>
          <section aria-label="Featured agents">
            <h2 className="label mb-2.5">Featured</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{featured.map((a) => <AgentTile key={a.id} agent={a} compact />)}</div>
          </section>
          <section aria-label="Recently added">
            <h2 className="label mb-2.5">Recently added</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{recent.map((a) => <AgentTile key={a.id} agent={a} compact />)}</div>
          </section>
        </div>
      )}

      <div className="flex gap-6">
        <aside className={cn('w-60 shrink-0', filtersOpen ? 'fixed inset-0 z-40 block overflow-y-auto bg-bg p-4 lg:static lg:p-0' : 'hidden lg:block')}>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs font-medium">Filters</span>
            <div className="flex items-center gap-2">
              {nFilters > 0 && <button className="text-xs text-accent hover:underline" onClick={() => setFilters(emptyFilters())}>Clear all</button>}
              <button className="lg:hidden" onClick={() => setFiltersOpen(false)} aria-label="Close filters"><X className="h-4 w-4" /></button>
            </div>
          </div>
          {facetDefs.map((d) => <FacetGroup key={d.key} def={d} agents={agents} filters={filters} setFilters={setFilters} />)}
        </aside>

        <section className="min-w-0 flex-1" aria-live="polite">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setFiltersOpen(true)}><Filter className="h-3.5 w-3.5" />Filters{nFilters > 0 && ` (${nFilters})`}</Button>
            <p className="text-[13px] text-muted">{loading ? 'Searching…' : <><span className="font-medium text-fg">{hits.length}</span> {hits.length === 1 ? 'agent' : 'agents'}{q && <> for “{q}”</>}</>}</p>
            <div className="flex-1" />
            <Select value={sort} onChange={(e) => { setSort(e.target.value as SortKey); setDir(1) }} aria-label="Sort by" className="w-44">
              {q && <option value="relevance">Sort: Relevance</option>}
              <option value="name">Sort: Name</option><option value="updated">Sort: Recently updated</option><option value="created">Sort: Recently added</option><option value="health">Sort: Health</option>
            </Select>
            <div className="flex rounded-md border border-border p-0.5" role="group" aria-label="View">
              {(['grid', 'table'] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} aria-pressed={view === v} aria-label={`${v} view`} className={cn('flex h-6 w-7 items-center justify-center rounded', view === v ? 'bg-raised text-fg' : 'text-subtle hover:text-fg')}>{v === 'grid' ? <LayoutGrid className="h-3.5 w-3.5" /> : <List className="h-3.5 w-3.5" />}</button>
              ))}
            </div>
          </div>
          {nFilters > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {facetDefs.flatMap((d) => filters[d.key].map((v) => (
                <button key={d.key + v} onClick={() => setFilters({ ...filters, [d.key]: filters[d.key].filter((x) => x !== v) })} className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-[11.5px] text-accent">{d.display(v)}<X className="h-3 w-3" /></button>
              )))}
            </div>
          )}
          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44" />)}</div>
          ) : hits.length === 0 ? (
            <EmptyState icon={Search} title="No agents match" description={q ? 'Try fewer words or a related term such as a skill, domain or platform.' : 'Adjust or clear the filters.'}
              action={<Button onClick={() => { setFilters(emptyFilters()); submit('') }}>Reset search and filters</Button>} />
          ) : view === 'grid' ? (
            <motion.div layout className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{hits.map((h) => <AgentTile key={h.agent.id} agent={h.agent} hit={q ? h : undefined} />)}</motion.div>
          ) : (
            <AgentTable hits={hits} sortKey={sort === 'relevance' ? undefined : sort} dir={dir} onSort={onSort} />
          )}
          {q && hits.length > 0 && hits.some((h) => !h.agent.a2aCompatible) && <p className="mt-3 text-xs text-subtle"><Badge tone="warn">No A2A</Badge> marks agents with a native interface only. They can be listed but are not directly callable over A2A.</p>}
        </section>
      </div>
    </div>
  )
}
