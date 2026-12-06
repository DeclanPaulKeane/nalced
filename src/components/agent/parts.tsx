import { Link } from 'react-router-dom'
import { ArrowUpRight, Server, ShieldAlert, UserX } from 'lucide-react'
import type { Agent } from '@/domain/types'
import { ApprovalBadge, Badge, HealthBadge, HealthDot } from '@/components/ui/badge'
import { IconTile } from '@/components/icons'
import { envLabel, protocolLabel, providerLabel } from '@/lib/labels'
import { cn, timeAgo } from '@/lib/utils'
import type { SearchHit } from '@/lib/search'

export const ProviderTag = ({ provider }: { provider: Agent['provider'] }) => (
  <span className="inline-flex items-center gap-1.5 text-xs text-muted"><span className="h-1.5 w-1.5 rounded-sm bg-accent/70" />{providerLabel[provider]}</span>
)
export const ProtocolChips = ({ agent }: { agent: Agent }) => (
  <div className="flex flex-wrap gap-1">
    {agent.protocols.map((p) => <Badge key={p} tone={p === 'a2a' ? 'accent' : 'neutral'}>{protocolLabel[p]}</Badge>)}
    {!agent.a2aCompatible && <Badge tone="warn">No A2A</Badge>}
  </div>
)
export const OwnerLine = ({ agent }: { agent: Agent }) =>
  agent.owner ? <span className="truncate text-xs text-muted">{agent.owner.team}</span> : <span className="inline-flex items-center gap-1 text-xs text-bad"><UserX className="h-3 w-3" />No owner</span>

export function AgentTile({ agent, hit, compact }: { agent: Agent; hit?: SearchHit; compact?: boolean }) {
  return (
    <Link to={`/agents/${agent.id}`} className="group flex flex-col rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/40 hover:bg-raised/40">
      <div className="flex items-start gap-3">
        <IconTile name={agent.icon} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2"><h3 className="truncate text-[13.5px] font-medium">{agent.name}</h3><ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-subtle opacity-0 transition-opacity group-hover:opacity-100" /></div>
          <div className="mt-0.5 flex items-center gap-2"><ProviderTag provider={agent.provider} /><span className="text-subtle">·</span><OwnerLine agent={agent} /></div>
        </div>
        <HealthDot health={agent.health} />
      </div>
      <p className="mt-3 line-clamp-2 text-[12.5px] leading-relaxed text-muted">{agent.description}</p>
      {!compact && (
        <>
          <div className="mt-3 flex flex-wrap gap-1">
            {agent.skills.slice(0, 3).map((s) => <span key={s.id} className="rounded border border-border bg-bg px-1.5 py-0.5 text-[11px] text-muted">{s.name}</span>)}
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-4">
            <ProtocolChips agent={agent} />
            <span className="mono text-subtle">v{agent.version}</span>
            <span className="text-xs text-subtle">{envLabel[agent.environment]}</span>
            <span className="ml-auto"><ApprovalBadge status={agent.governance.approval} /></span>
          </div>
        </>
      )}
      {hit && hit.score > 0 && (
        <div className="mt-3 flex items-center gap-2 border-t border-border pt-2.5 text-[11.5px] text-subtle">
          <span className="whitespace-nowrap rounded bg-accent/10 px-1.5 py-0.5 font-mono text-accent">score {hit.score.toFixed(1)}</span><span className="truncate">{hit.explanation}</span>
        </div>
      )}
    </Link>
  )
}

export type SortKey = 'relevance' | 'name' | 'updated' | 'created' | 'health' | 'version'
const healthRank = { healthy: 0, degraded: 1, unknown: 2, down: 3 }
export function sortHits(hits: SearchHit[], key: SortKey, dir: 1 | -1 = 1): SearchHit[] {
  const c = [...hits]
  const by: Record<SortKey, (a: SearchHit, b: SearchHit) => number> = {
    relevance: (a, b) => b.score - a.score || a.agent.name.localeCompare(b.agent.name),
    name: (a, b) => a.agent.name.localeCompare(b.agent.name),
    updated: (a, b) => +new Date(b.agent.updatedAt) - +new Date(a.agent.updatedAt),
    created: (a, b) => +new Date(b.agent.createdAt) - +new Date(a.agent.createdAt),
    health: (a, b) => healthRank[a.agent.health] - healthRank[b.agent.health] || a.agent.name.localeCompare(b.agent.name),
    version: (a, b) => a.agent.version.localeCompare(b.agent.version, undefined, { numeric: true }),
  }
  return c.sort((a, b) => dir * by[key](a, b))
}

export function AgentTable({ hits, sortKey, onSort, dir }: { hits: SearchHit[]; sortKey?: SortKey; dir?: 1 | -1; onSort?: (k: SortKey) => void }) {
  const th = (k: SortKey | null, label: string, cls = '') => (
    <th scope="col" className={cn('whitespace-nowrap px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-subtle', cls)}>
      {k && onSort ? <button className={cn('hover:text-fg', sortKey === k && 'text-fg')} onClick={() => onSort(k)}>{label}{sortKey === k ? (dir === -1 ? ' ↓' : ' ↑') : ''}</button> : label}
    </th>
  )
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-surface">
      <table className="w-full min-w-[980px] text-[13px]">
        <thead className="border-b border-border bg-raised/40"><tr>
          {th('name', 'Agent')}{th(null, 'Provider')}{th(null, 'Owner')}{th(null, 'Skills')}{th(null, 'Protocol')}{th('version', 'Version')}{th(null, 'Env')}{th('health', 'Health')}{th(null, 'Governance')}
        </tr></thead>
        <tbody>
          {hits.map(({ agent: a }) => (
            <tr key={a.id} className="border-b border-border/60 last:border-0 hover:bg-raised/40">
              <td className="max-w-[280px] px-3 py-2.5"><Link to={`/agents/${a.id}`} className="flex items-center gap-2.5"><IconTile name={a.icon} size="sm" /><span className="min-w-0"><span className="block truncate font-medium hover:text-accent">{a.name}</span><span className="block truncate text-xs text-muted">{a.description}</span></span></Link></td>
              <td className="whitespace-nowrap px-3 py-2.5"><ProviderTag provider={a.provider} /></td>
              <td className="px-3 py-2.5"><OwnerLine agent={a} /></td>
              <td className="max-w-[200px] px-3 py-2.5 text-xs text-muted"><span className="line-clamp-2">{a.skills.map((s) => s.name).join(', ')}</span></td>
              <td className="px-3 py-2.5"><ProtocolChips agent={a} /></td>
              <td className="mono px-3 py-2.5 text-muted">{a.version}</td>
              <td className="whitespace-nowrap px-3 py-2.5 text-xs text-muted">{envLabel[a.environment]}</td>
              <td className="px-3 py-2.5"><HealthBadge health={a.health} /></td>
              <td className="px-3 py-2.5"><ApprovalBadge status={a.governance.approval} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export const updatedLabel = (a: Agent) => `Updated ${timeAgo(a.updatedAt)}`
export const AlertIcon = ShieldAlert
export const ServerIcon = Server
