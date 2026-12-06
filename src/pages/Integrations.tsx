import { Link } from 'react-router-dom'
import { Cloud, GitBranch, Plug, Server, Boxes, Globe, Waypoints } from 'lucide-react'
import { PageHeader, Notice } from '@/components/ui/primitives'
import { Badge } from '@/components/ui/badge'
import { useStore } from '@/state/store'
import { timeAgo } from '@/lib/utils'
import { integrationMeta } from '@/data/integrationMeta'

const icons = { Cloud, Server, Boxes, Globe, Waypoints, Plug, GitHub: GitBranch }
export default function Integrations() {
  const items = useStore((s) => s.integrations)
  return (
    <div>
      <PageHeader title="Integrations" description="Connect the platforms that host your agents. Declan reads inventory with a read-only identity and never stores cloud credentials." />
      <Notice className="mb-5" tone="warn" title="Simulated connectors">Connections in this prototype are simulated. Discovery uses sample inventory, and no cloud account is contacted.</Notice>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((i) => {
          const m = integrationMeta[i.id]
          const Icon = icons[m.icon as keyof typeof icons] ?? Plug
          return (
            <Link key={i.id} to={`/integrations/${i.id}`} className="flex flex-col rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/40 hover:bg-raised/40">
              <div className="flex items-start gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-raised text-accent"><Icon className="h-4 w-4" /></div>
                <div className="min-w-0 flex-1"><h3 className="text-[13.5px] font-medium">{m.name}</h3><p className="text-xs text-muted">{m.kind}</p></div><Badge tone={i.status === 'connected' ? 'ok' : i.status === 'error' ? 'bad' : 'neutral'} dot>{i.status === 'connected' ? 'Connected' : i.status === 'error' ? 'Error' : 'Available'}</Badge></div>
              <p className="mt-3 line-clamp-2 text-[12.5px] text-muted">{m.description}</p>
              <div className="mt-auto flex items-center justify-between pt-4 text-xs text-subtle"><span>{i.status === 'connected' ? `${i.discoveredCount} ${m.id === 'kong-gateway' ? 'routes' : 'discovered'}` : 'Not connected'}</span><span>{i.lastSyncAt ? `Synced ${timeAgo(i.lastSyncAt)}` : ''}</span></div>
            </Link>)
        })}
      </div>
    </div>
  )
}
