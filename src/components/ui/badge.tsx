import { cn } from '@/lib/utils'
import type { ApprovalStatus, Health, SecurityReview } from '@/domain/types'
import { approvalLabel, healthLabel, reviewLabel } from '@/lib/labels'

export type Tone = 'neutral' | 'ok' | 'warn' | 'bad' | 'accent'
const tones: Record<Tone, string> = {
  neutral: 'border-border bg-raised text-muted',
  ok: 'border-ok/25 bg-ok/10 text-ok',
  warn: 'border-warn/25 bg-warn/10 text-warn',
  bad: 'border-bad/25 bg-bad/10 text-bad',
  accent: 'border-accent/25 bg-accent/10 text-accent',
}
export function Badge({ tone = 'neutral', className, children, dot }: { tone?: Tone; className?: string; children: React.ReactNode; dot?: boolean }) {
  return (
    <span className={cn('inline-flex h-5 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 text-[11px] font-medium', tones[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}
const healthTone: Record<Health, Tone> = { healthy: 'ok', degraded: 'warn', down: 'bad', unknown: 'neutral' }
export const HealthBadge = ({ health }: { health: Health }) => <Badge tone={healthTone[health]} dot>{healthLabel[health]}</Badge>
const apTone: Record<ApprovalStatus, Tone> = { approved: 'ok', unreviewed: 'warn', deprecated: 'neutral', rejected: 'bad' }
export const ApprovalBadge = ({ status }: { status: ApprovalStatus }) => <Badge tone={apTone[status]}>{approvalLabel[status]}</Badge>
const rvTone: Record<SecurityReview, Tone> = { passed: 'ok', pending: 'warn', required: 'bad', failed: 'bad', 'not-required': 'neutral' }
export const ReviewBadge = ({ status }: { status: SecurityReview }) => <Badge tone={rvTone[status]}>{reviewLabel[status]}</Badge>
export const Simulated = ({ label = 'Simulated' }: { label?: string }) => (
  <span className="inline-flex h-5 items-center rounded-full border border-dashed border-warn/40 px-2 text-[10.5px] font-medium uppercase tracking-wide text-warn">{label}</span>
)
export const HealthDot = ({ health }: { health: Health }) => (
  <span title={healthLabel[health]} className={cn('inline-block h-2 w-2 rounded-full', health === 'healthy' && 'bg-ok', health === 'degraded' && 'bg-warn', health === 'down' && 'bg-bad', health === 'unknown' && 'bg-subtle')} />
)
