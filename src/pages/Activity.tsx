import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity as ActivityIcon } from 'lucide-react'
import { PageHeader, Card, EmptyState, Select } from '@/components/ui/primitives'
import { Badge } from '@/components/ui/badge'
import { useStore } from '@/state/store'
import { fmtDateTime, timeAgo } from '@/lib/utils'

export default function Activity() {
  const events = useStore((s) => s.activity)
  const [kind, setKind] = useState('all')
  const rows = useMemo(() => events.filter((e) => kind === 'all' || e.kind === kind), [events, kind])
  return (
    <div>
      <PageHeader title="Activity" description="Everything that changed in the workspace, newest first." actions={<Select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Event type"><option value="all">All events</option>{['registration', 'version', 'ownership', 'access', 'config', 'governance', 'sync', 'gateway'].map((k) => <option key={k} value={k}>{k}</option>)}</Select>} />
      {rows.length === 0 ? <EmptyState icon={ActivityIcon} title="No events" /> : <Card><ul>{rows.map((e) => <li key={e.id} className="flex items-start gap-3 border-b border-border/60 px-4 py-3 text-[13px] last:border-0"><Badge>{e.kind}</Badge><span className="min-w-0 flex-1"><span className="text-muted">{e.actor}</span> · {e.subjectName && <Link to={`/agents/${e.subjectId}/activity`} className="font-medium hover:text-accent">{e.subjectName}: </Link>}{e.message}</span><span className="shrink-0 text-xs text-subtle" title={fmtDateTime(e.at)}>{timeAgo(e.at)}</span></li>)}</ul></Card>}
    </div>
  )
}
