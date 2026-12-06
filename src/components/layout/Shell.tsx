import { Suspense, useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, Check, ChevronRight, ChevronsUpDown, Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { navGroups } from '@/nav'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger, Kbd } from '@/components/ui/primitives'
import { CommandPalette } from './CommandPalette'
import { cn, timeAgo } from '@/lib/utils'
import { setPrefs, setState, useStore } from '@/state/store'
import { useTheme } from '@/hooks/useTheme'
import { useAgents } from '@/hooks/useData'
import { mcpRegistry } from '@/services'
import { envLabel } from '@/lib/labels'
import type { Environment } from '@/domain/types'

const orgs = ['Contoso Industries', 'Fabrikam Retail', 'Northwind Labs']
const envs: (Environment | 'all')[] = ['all', 'production', 'staging', 'development']

function SidebarBody({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const prefs = useStore((s) => s.prefs)
  const pending = useStore((s) => s.accessRequests.filter((r) => r.status === 'pending').length)
  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-12 items-center border-b border-border px-3', collapsed ? 'justify-center' : 'justify-between')}>
        <Link to="/" onClick={onNavigate} aria-label="Declan home"><Logo collapsed={collapsed} /></Link>
      </div>
      <div className="px-2 pt-2">
        <Dropdown>
          <DropdownTrigger asChild>
            <button className={cn('flex w-full items-center gap-2 rounded-md border border-border bg-raised/60 px-2 py-1.5 text-left hover:bg-raised', collapsed && 'justify-center px-0')} aria-label="Switch organization">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-accent/20 text-[10px] font-semibold text-accent">{prefs.org[0]}</span>
              {!collapsed && <><span className="min-w-0 flex-1 truncate text-[13px]">{prefs.org}</span><ChevronsUpDown className="h-3.5 w-3.5 text-subtle" /></>}
            </button>
          </DropdownTrigger>
          <DropdownContent align="start">
            <DropdownLabel>Organization</DropdownLabel>
            {orgs.map((o) => <DropdownItem key={o} onSelect={() => setPrefs({ org: o })}>{o}{o === prefs.org && <Check className="ml-auto h-3.5 w-3.5" />}</DropdownItem>)}
          </DropdownContent>
        </Dropdown>
      </div>
      <nav className="mt-2 flex-1 space-y-4 overflow-y-auto px-2 py-2" aria-label="Primary">
        {navGroups.map((g) => (
          <div key={g.label}>
            {!collapsed && <p className="label mb-1 px-2">{g.label}</p>}
            {collapsed && <div className="mx-2 mb-1 h-px bg-border" />}
            <ul className="space-y-0.5">
              {g.items.map((i) => (
                <li key={i.to}>
                  <NavLink to={i.to} end={i.to === '/'} onClick={onNavigate} title={collapsed ? i.label : undefined}
                    className={({ isActive }) => cn('group flex h-8 items-center gap-2.5 rounded-md px-2 text-[13px] transition-colors', collapsed && 'justify-center px-0', isActive ? 'bg-raised font-medium text-fg' : 'text-muted hover:bg-raised/60 hover:text-fg')}>
                    {({ isActive }) => (<>
                      <i.icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-accent' : 'text-subtle group-hover:text-muted')} />
                      {!collapsed && <span className="flex-1 truncate">{i.label}</span>}
                      {!collapsed && i.to === '/access' && pending > 0 && <span className="rounded-full bg-accent/15 px-1.5 text-[10.5px] font-medium text-accent">{pending}</span>}
                    </>)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="space-y-2 border-t border-border p-2">
        <Dropdown>
          <DropdownTrigger asChild>
            <button className={cn('flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[12.5px] text-muted hover:bg-raised hover:text-fg', collapsed && 'justify-center px-0')} aria-label="Select environment">
              <span className={cn('h-2 w-2 rounded-full', prefs.environment === 'all' ? 'bg-subtle' : prefs.environment === 'production' ? 'bg-ok' : prefs.environment === 'staging' ? 'bg-warn' : 'bg-accent')} />
              {!collapsed && <><span className="flex-1 text-left">{prefs.environment === 'all' ? 'All environments' : envLabel[prefs.environment]}</span><ChevronsUpDown className="h-3.5 w-3.5 text-subtle" /></>}
            </button>
          </DropdownTrigger>
          <DropdownContent align="start" side="top">
            <DropdownLabel>Environment scope</DropdownLabel>
            {envs.map((e) => <DropdownItem key={e} onSelect={() => setPrefs({ environment: e })}>{e === 'all' ? 'All environments' : envLabel[e]}{e === prefs.environment && <Check className="ml-auto h-3.5 w-3.5" />}</DropdownItem>)}
          </DropdownContent>
        </Dropdown>
        <div className={cn('flex items-center gap-2 rounded-md px-2 py-1.5', collapsed && 'justify-center px-0')}>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/20 text-[11px] font-semibold text-accent">DK</span>
          {!collapsed && <div className="min-w-0 flex-1 leading-tight"><p className="truncate text-[12.5px]">Declan Keane</p><p className="truncate text-[11px] text-subtle">{prefs.role === 'admin' ? 'Workspace admin' : 'Developer'}</p></div>}
        </div>
      </div>
    </div>
  )
}

function useCrumbs() {
  const { pathname } = useLocation()
  const agents = useAgents()
  return useMemo(() => {
    const parts = pathname.split('/').filter(Boolean)
    const names: Record<string, string> = { discover: 'Discover', agents: 'Agent Catalog', mcp: 'MCP Registry', playground: 'Playground', 'agent-cards': 'Agent Cards', graph: 'Dependency Graph', developers: 'Machine Discovery', integrations: 'Integrations', access: 'Access Requests', governance: 'Governance', activity: 'Activity', settings: 'Workspace Settings', new: 'Register', edit: 'Edit', connect: 'Connect' }
    const crumbs: { label: string; to: string }[] = [{ label: 'Declan', to: '/' }]
    let acc = ''
    parts.forEach((p, i) => {
      acc += '/' + p
      let label = names[p] ?? p
      if (parts[i - 1] === 'agents' && p !== 'new') label = agents.find((a) => a.id === p)?.name ?? p
      if (parts[i - 1] === 'mcp') label = mcpRegistry.get(p)?.name ?? p
      if (parts[i - 1] === 'integrations') label = p.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      if (['overview', 'skills', 'connect', 'card', 'playground', 'dependencies', 'governance', 'activity'].includes(p) && parts[i - 2] === 'agents') label = p.charAt(0).toUpperCase() + p.slice(1)
      crumbs.push({ label, to: acc })
    })
    return crumbs
  }, [pathname, agents])
}

export function Shell({ fallback }: { fallback: React.ReactNode }) {
  const collapsed = useStore((s) => s.prefs.sidebarCollapsed)
  const prefs = useStore((s) => s.prefs)
  const notifications = useStore((s) => s.notifications)
  const read = useStore((s) => s.readNotifications)
  const { theme, toggle } = useTheme()
  const nav = useNavigate()
  const loc = useLocation()
  const crumbs = useCrumbs()
  const [palette, setPalette] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [q, setQ] = useState('')
  const unread = notifications.filter((n) => !read.includes(n.id))

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((o) => !o) } }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])
  useEffect(() => { setMobile(false); document.getElementById('main')?.scrollTo(0, 0) }, [loc.pathname])

  return (
    <div className="flex h-full bg-bg">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:rounded focus:bg-accent focus:px-3 focus:py-1.5 focus:text-accent-fg">Skip to content</a>
      <aside className={cn('hidden shrink-0 border-r border-border bg-surface transition-[width] duration-200 md:block', collapsed ? 'w-[56px]' : 'w-[244px]')}>
        <SidebarBody collapsed={collapsed} />
      </aside>
      {mobile && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobile(false)} />
          <motion.aside initial={{ x: -260 }} animate={{ x: 0 }} transition={{ duration: 0.18 }} className="absolute inset-y-0 left-0 w-[260px] border-r border-border bg-surface">
            <button className="absolute right-2 top-3 rounded p-1 text-muted" onClick={() => setMobile(false)} aria-label="Close menu"><X className="h-4 w-4" /></button>
            <SidebarBody collapsed={false} onNavigate={() => setMobile(false)} />
          </motion.aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border bg-bg/80 px-3 backdrop-blur md:px-4">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="hidden md:inline-flex" onClick={() => setPrefs({ sidebarCollapsed: !collapsed })} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </Button>
          <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1 text-[13px] sm:flex">
            {crumbs.map((c, i) => (
              <span key={c.to} className="flex min-w-0 items-center gap-1">
                {i > 0 && <ChevronRight className="h-3 w-3 shrink-0 text-subtle" />}
                {i === crumbs.length - 1 ? <span className="truncate font-medium">{c.label}</span> : <Link to={c.to} className="truncate text-muted hover:text-fg">{c.label}</Link>}
              </span>
            ))}
          </nav>
          <div className="flex-1" />
          <form className="relative hidden w-64 lg:block" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { nav(`/discover?q=${encodeURIComponent(q.trim())}`); setQ('') } }} role="search">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-subtle" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search agents…" aria-label="Search agents"
              className="h-8 w-full rounded-md border border-border bg-surface pl-8 pr-2 text-[13px] placeholder:text-subtle focus-visible:border-accent/60 focus-visible:outline-none" />
          </form>
          <Button variant="outline" size="sm" onClick={() => setPalette(true)} className="gap-2 text-muted" aria-label="Open command palette">
            <Search className="h-3.5 w-3.5 lg:hidden" /><span className="hidden lg:inline">Command</span><span className="hidden items-center gap-0.5 sm:flex"><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
          </Button>
          <Dropdown>
            <DropdownTrigger asChild>
              <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications${unread.length ? `, ${unread.length} unread` : ''}`}>
                <Bell className="h-4 w-4" />
                {unread.length > 0 && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent" />}
              </Button>
            </DropdownTrigger>
            <DropdownContent className="w-80">
              <div className="flex items-center justify-between px-2 py-1"><span className="text-[13px] font-medium">Notifications</span>
                {unread.length > 0 && <button className="text-xs text-accent hover:underline" onClick={() => setState({ readNotifications: notifications.map((n) => n.id) })}>Mark all read</button>}</div>
              <DropdownSeparator />
              {notifications.length === 0 && <p className="px-2 py-6 text-center text-xs text-muted">You are all caught up.</p>}
              {notifications.map((n) => (
                <DropdownItem key={n.id} onSelect={() => { setState((s) => ({ readNotifications: [...new Set([...s.readNotifications, n.id])] })); if (n.href) nav(n.href) }} className="items-start">
                  <span className={cn('mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full', n.level === 'bad' ? 'bg-bad' : n.level === 'warn' ? 'bg-warn' : 'bg-accent', read.includes(n.id) && 'opacity-30')} />
                  <span className="min-w-0"><span className="block text-[13px]">{n.title}</span><span className="block text-xs text-muted">{n.body} · {timeAgo(n.at)}</span></span>
                </DropdownItem>
              ))}
            </DropdownContent>
          </Dropdown>
          <Button variant="ghost" size="icon" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</Button>
          <Dropdown>
            <DropdownTrigger asChild>
              <button className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/20 text-[11px] font-semibold text-accent" aria-label="User menu">DK</button>
            </DropdownTrigger>
            <DropdownContent>
              <div className="px-2 py-1.5"><p className="text-[13px] font-medium">Declan Keane</p><p className="text-xs text-muted">declan@agentdeclan.com</p></div>
              <DropdownSeparator />
              <DropdownLabel>View as</DropdownLabel>
              <DropdownItem onSelect={() => setPrefs({ role: 'admin' })}>Workspace admin{prefs.role === 'admin' && <Check className="ml-auto h-3.5 w-3.5" />}</DropdownItem>
              <DropdownItem onSelect={() => setPrefs({ role: 'developer' })}>Developer{prefs.role === 'developer' && <Check className="ml-auto h-3.5 w-3.5" />}</DropdownItem>
              <DropdownSeparator />
              <DropdownItem onSelect={() => nav('/settings')}>Workspace settings</DropdownItem>
            </DropdownContent>
          </Dropdown>
        </header>
        <main id="main" className="flex-1 overflow-y-auto" tabIndex={-1}>
          <motion.div key={loc.pathname.split('/').slice(0, 3).join('/')} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }} className="mx-auto w-full max-w-[1280px] px-4 py-6 md:px-8 md:py-8">
            <Suspense fallback={fallback}><Outlet /></Suspense>
          </motion.div>
        </main>
      </div>
      <CommandPalette open={palette} setOpen={setPalette} />
    </div>
  )
}
