import { useEffect, useState } from 'react'
import { Command } from 'cmdk'
import { useNavigate } from 'react-router-dom'
import { Bot, FilePlus2, Library, Moon, RotateCcw, Search, ShieldCheck, Sun, UserCheck } from 'lucide-react'
import { navGroups } from '@/nav'
import { useAgents } from '@/hooks/useData'
import { mcpRegistry } from '@/services'
import { useTheme } from '@/hooks/useTheme'
import { resetDemoData } from '@/state/store'
import { toast } from '@/components/ui/toast'
import { providerLabel } from '@/lib/labels'
import { Kbd } from '@/components/ui/primitives'

export function CommandPalette({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const nav = useNavigate()
  const agents = useAgents()
  const { toggle, theme } = useTheme()
  const [q, setQ] = useState('')
  useEffect(() => { if (!open) setQ('') }, [open])
  const go = (to: string) => { setOpen(false); nav(to) }
  const item = 'flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] aria-selected:bg-raised'
  return (
    <Command.Dialog open={open} onOpenChange={setOpen} label="Command palette" shouldFilter
      className="fixed left-1/2 top-[14vh] z-[70] w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
      overlayClassName="fixed inset-0 z-[65] bg-black/60">
      <div className="flex items-center gap-2 border-b border-border px-3.5">
        <Search className="h-4 w-4 text-subtle" />
        <Command.Input value={q} onValueChange={setQ} placeholder="Search agents, MCP servers, pages and actions" className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-subtle" />
        <Kbd>esc</Kbd>
      </div>
      <Command.List className="max-h-[52vh] overflow-y-auto p-1.5">
        <Command.Empty className="px-3 py-8 text-center text-[13px] text-muted">No results for “{q}”.</Command.Empty>
        {q.trim().length > 2 && (
          <Command.Group heading="Natural-language search" className="px-1 pb-1 text-[11px] uppercase tracking-wider text-subtle [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
            <Command.Item value={`search ${q}`} forceMount onSelect={() => go(`/discover?q=${encodeURIComponent(q)}`)} className={item + ' normal-case tracking-normal text-fg'}>
              <Search className="h-4 w-4 text-accent" /> Discover agents for “{q}”
            </Command.Item>
          </Command.Group>
        )}
        <Command.Group heading="Actions" className="px-1 pb-1 text-[11px] uppercase tracking-wider text-subtle [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
          <Command.Item value="register agent new" onSelect={() => go('/agents/new')} className={item + ' normal-case tracking-normal text-fg'}><FilePlus2 className="h-4 w-4 text-muted" />Register an agent</Command.Item>
          <Command.Item value="request access" onSelect={() => go('/access')} className={item + ' normal-case tracking-normal text-fg'}><UserCheck className="h-4 w-4 text-muted" />Review access requests</Command.Item>
          <Command.Item value="governance review" onSelect={() => go('/governance')} className={item + ' normal-case tracking-normal text-fg'}><ShieldCheck className="h-4 w-4 text-muted" />Open governance</Command.Item>
          <Command.Item value="toggle theme dark light" onSelect={() => { toggle(); setOpen(false) }} className={item + ' normal-case tracking-normal text-fg'}>{theme === 'dark' ? <Sun className="h-4 w-4 text-muted" /> : <Moon className="h-4 w-4 text-muted" />}Switch to {theme === 'dark' ? 'light' : 'dark'} theme</Command.Item>
          <Command.Item value="reset demo data" onSelect={() => { resetDemoData(); toast('Demo data reset'); setOpen(false) }} className={item + ' normal-case tracking-normal text-fg'}><RotateCcw className="h-4 w-4 text-muted" />Reset demo data</Command.Item>
        </Command.Group>
        <Command.Group heading="Pages" className="px-1 pb-1 text-[11px] uppercase tracking-wider text-subtle [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
          {navGroups.flatMap((g) => g.items).map((i) => (
            <Command.Item key={i.to} value={`page ${i.label} ${i.keywords ?? ''}`} onSelect={() => go(i.to)} className={item + ' normal-case tracking-normal text-fg'}><i.icon className="h-4 w-4 text-muted" />{i.label}</Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Agents" className="px-1 pb-1 text-[11px] uppercase tracking-wider text-subtle [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
          {agents.map((a) => (
            <Command.Item key={a.id} value={`agent ${a.name} ${a.declan.tags.join(' ')} ${a.skills.map((s) => s.name).join(' ')}`} onSelect={() => go(`/agents/${a.id}`)} className={item + ' normal-case tracking-normal text-fg'}>
              <Bot className="h-4 w-4 text-muted" /><span className="flex-1 truncate">{a.name}</span><span className="text-xs text-subtle">{providerLabel[a.provider]}</span>
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="MCP servers" className="px-1 pb-1 text-[11px] uppercase tracking-wider text-subtle [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
          {mcpRegistry.list().map((m) => (
            <Command.Item key={m.id} value={`mcp ${m.name} ${m.tools.map((t) => t.name).join(' ')}`} onSelect={() => go(`/mcp/${m.id}`)} className={item + ' normal-case tracking-normal text-fg'}>
              <Library className="h-4 w-4 text-muted" /><span className="flex-1 truncate">{m.name}</span><span className="text-xs text-subtle">{m.tools.length} tools</span>
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
      <div className="flex items-center justify-between border-t border-border px-3.5 py-2 text-[11px] text-subtle">
        <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate <Kbd>↵</Kbd> open</span>
        <span>Declan</span>
      </div>
    </Command.Dialog>
  )
}
