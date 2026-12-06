import { cn } from '@/lib/utils'

/** Declan mark: an "A"-shaped route with three connected nodes. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('h-6 w-6', className)} fill="none" aria-hidden>
      <rect width="32" height="32" rx="8" className="fill-accent/15 stroke-accent/40" strokeWidth="1" />
      <g className="stroke-accent" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.5 23 16 9l6.5 14" />
        <path d="M12.2 18.2h7.6" />
      </g>
      <circle cx="16" cy="8.6" r="2.4" className="fill-accent" />
      <circle cx="9.5" cy="23" r="1.9" className="fill-surface stroke-accent" strokeWidth="1.6" />
      <circle cx="22.5" cy="23" r="1.9" className="fill-surface stroke-accent" strokeWidth="1.6" />
    </svg>
  )
}
export function Logo({ className, collapsed }: { className?: string; collapsed?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <LogoMark />
      {!collapsed && <span className="text-[15px] font-semibold tracking-tight">declan</span>}
    </div>
  )
}
