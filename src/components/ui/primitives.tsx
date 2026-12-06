import * as React from 'react'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import * as DropdownPrimitive from '@radix-ui/react-dropdown-menu'
import * as SwitchPrimitive from '@radix-ui/react-switch'
import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { Check, ChevronDown, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export const Card = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => <div className={cn('rounded-lg border border-border bg-surface', className)} {...p} />
export const CardHeader = ({ title, description, actions, className }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; className?: string }) => (
  <div className={cn('flex items-start justify-between gap-3 border-b border-border px-4 py-3', className)}>
    <div className="min-w-0">
      <h3 className="text-[13px] font-medium">{title}</h3>
      {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
    </div>
    {actions}
  </div>
)

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn('h-8 w-full rounded-md border border-border bg-bg px-2.5 text-[13px] placeholder:text-subtle focus-visible:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20 disabled:opacity-60', className)} {...p} />
))
Input.displayName = 'Input'
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn('min-h-[80px] w-full rounded-md border border-border bg-bg px-2.5 py-2 text-[13px] placeholder:text-subtle focus-visible:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20', className)} {...p} />
))
Textarea.displayName = 'Textarea'

export function Select({ className, children, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={cn('relative inline-block', className)}>
      <select className="h-8 w-full appearance-none rounded-md border border-border bg-bg pl-2.5 pr-7 text-[13px] focus-visible:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20" {...p}>{children}</select>
      <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-3.5 w-3.5 text-subtle" />
    </div>
  )
}

export function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn('block space-y-1.5', className)}>
      <span className="text-xs font-medium text-muted">{label}</span>
      {children}
      {hint && !error && <span className="block text-[11.5px] text-subtle">{hint}</span>}
      {error && <span className="block text-[11.5px] text-bad">{error}</span>}
    </label>
  )
}

export function Checkbox({ checked, onChange, label, id }: { checked: boolean; onChange: (v: boolean) => void; label?: React.ReactNode; id?: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[13px]">
      <button type="button" role="checkbox" aria-checked={checked} id={id} onClick={() => onChange(!checked)}
        className={cn('flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors', checked ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-bg hover:border-subtle')}>
        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
      </button>
      {label}
    </label>
  )
}

export const Switch = ({ checked, onCheckedChange, label }: { checked: boolean; onCheckedChange: (v: boolean) => void; label?: string }) => (
  <SwitchPrimitive.Root checked={checked} onCheckedChange={onCheckedChange} aria-label={label}
    className="relative h-5 w-9 shrink-0 rounded-full border border-border bg-raised transition-colors data-[state=checked]:border-accent data-[state=checked]:bg-accent">
    <SwitchPrimitive.Thumb className="block h-3.5 w-3.5 translate-x-[3px] rounded-full bg-fg transition-transform data-[state=checked]:translate-x-[18px] data-[state=checked]:bg-accent-fg" />
  </SwitchPrimitive.Root>
)

export const Tabs = TabsPrimitive.Root
export const TabsList = ({ className, ...p }: React.ComponentProps<typeof TabsPrimitive.List>) => (
  <TabsPrimitive.List className={cn('flex gap-1 overflow-x-auto border-b border-border', className)} {...p} />
)
export const TabsTrigger = ({ className, ...p }: React.ComponentProps<typeof TabsPrimitive.Trigger>) => (
  <TabsPrimitive.Trigger className={cn('relative -mb-px h-9 shrink-0 border-b-2 border-transparent px-3 text-[13px] font-medium text-muted transition-colors hover:text-fg data-[state=active]:border-accent data-[state=active]:text-fg', className)} {...p} />
)
export const TabsContent = ({ className, ...p }: React.ComponentProps<typeof TabsPrimitive.Content>) => <TabsPrimitive.Content className={cn('pt-5 focus-visible:outline-none', className)} {...p} />

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close
export function DialogContent({ title, description, children, className, wide }: { title: string; description?: string; children: React.ReactNode; className?: string; wide?: boolean }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[1px] data-[state=open]:animate-in" />
      <DialogPrimitive.Content className={cn('fixed left-1/2 top-1/2 z-50 max-h-[88vh] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-surface shadow-2xl focus:outline-none', wide ? 'max-w-3xl' : 'max-w-lg', className)}>
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <DialogPrimitive.Title className="text-sm font-medium">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="mt-0.5 text-xs text-muted">{description ?? ''}</DialogPrimitive.Description>
          </div>
          <DialogPrimitive.Close className="rounded p-1 text-muted hover:bg-raised hover:text-fg" aria-label="Close"><X className="h-4 w-4" /></DialogPrimitive.Close>
        </div>
        <div className="p-5">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export const Dropdown = DropdownPrimitive.Root
export const DropdownTrigger = DropdownPrimitive.Trigger
export const DropdownContent = ({ className, ...p }: React.ComponentProps<typeof DropdownPrimitive.Content>) => (
  <DropdownPrimitive.Portal>
    <DropdownPrimitive.Content sideOffset={6} align="end" className={cn('z-50 min-w-[200px] rounded-lg border border-border bg-surface p-1 shadow-xl shadow-black/30', className)} {...p} />
  </DropdownPrimitive.Portal>
)
export const DropdownItem = ({ className, ...p }: React.ComponentProps<typeof DropdownPrimitive.Item>) => (
  <DropdownPrimitive.Item className={cn('flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[13px] outline-none data-[highlighted]:bg-raised', className)} {...p} />
)
export const DropdownLabel = ({ className, ...p }: React.ComponentProps<typeof DropdownPrimitive.Label>) => <DropdownPrimitive.Label className={cn('px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-subtle', className)} {...p} />
export const DropdownSeparator = () => <DropdownPrimitive.Separator className="my-1 h-px bg-border" />

export const TooltipProvider = TooltipPrimitive.Provider
export function Tooltip({ content, children }: { content: React.ReactNode; children: React.ReactNode }) {
  return (
    <TooltipPrimitive.Root delayDuration={250}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content sideOffset={6} className="z-[60] rounded-md border border-border bg-raised px-2 py-1 text-xs shadow-lg">{content}</TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn('relative overflow-hidden rounded-md bg-raised', className)}>
    <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-fg/5 to-transparent" />
  </div>
)

export function EmptyState({ icon: Icon, title, description, action }: { icon: React.ComponentType<{ className?: string }>; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 py-14 text-center">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-raised text-muted"><Icon className="h-4 w-4" /></div>
      <p className="text-sm font-medium">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export const Kbd = ({ children }: { children: React.ReactNode }) => (
  <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-raised px-1 font-mono text-[10.5px] text-muted">{children}</kbd>
)

export function Notice({ tone = 'info', title, children, className }: { tone?: 'info' | 'warn' | 'bad' | 'ok'; title?: string; children: React.ReactNode; className?: string }) {
  const c = { info: 'border-accent/25 bg-accent/5', warn: 'border-warn/30 bg-warn/5', bad: 'border-bad/30 bg-bad/5', ok: 'border-ok/30 bg-ok/5' }[tone]
  return (
    <div className={cn('rounded-lg border px-3.5 py-2.5 text-[12.5px]', c, className)} role={tone === 'bad' ? 'alert' : undefined}>
      {title && <p className="mb-0.5 font-medium">{title}</p>}
      <div className="text-muted [&_b]:text-fg [&_code]:text-fg">{children}</div>
    </div>
  )
}

export function PageHeader({ title, description, actions, meta }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; meta?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-xl font-medium tracking-tight">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[13px] text-muted">{description}</p>}
        {meta}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Stat({ label, value, sub, tone }: { label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: 'ok' | 'warn' | 'bad' }) {
  return (
    <div className="min-w-0">
      <p className="label">{label}</p>
      <p className={cn('mt-1 text-2xl font-medium tabular-nums tracking-tight', tone === 'ok' && 'text-ok', tone === 'warn' && 'text-warn', tone === 'bad' && 'text-bad')}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
    </div>
  )
}

export function KV({ label, children, mono }: { label: string; children: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/60 py-2 last:border-0">
      <dt className="shrink-0 text-xs text-muted">{label}</dt>
      <dd className={cn('min-w-0 text-right text-[13px]', mono && 'mono break-all')}>{children}</dd>
    </div>
  )
}
