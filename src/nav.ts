import { Activity, BookMarked, Bot, Compass, FileJson, GitFork, LayoutDashboard, LibraryBig, Plug, Settings, ShieldCheck, TerminalSquare, UserCheck, Waypoints } from 'lucide-react'
import type { ComponentType } from 'react'

export interface NavItem { label: string; to: string; icon: ComponentType<{ className?: string }>; keywords?: string }
export interface NavGroup { label: string; items: NavItem[] }
export const navGroups: NavGroup[] = [
  { label: 'Workspace', items: [
    { label: 'Overview', to: '/', icon: LayoutDashboard },
    { label: 'Discover', to: '/discover', icon: Compass, keywords: 'search find agents' },
    { label: 'Agent Catalog', to: '/agents', icon: Bot, keywords: 'registry table' },
    { label: 'MCP Registry', to: '/mcp', icon: LibraryBig, keywords: 'model context protocol servers tools' },
  ] },
  { label: 'Development', items: [
    { label: 'Playground', to: '/playground', icon: TerminalSquare, keywords: 'try chat invoke' },
    { label: 'Agent Cards', to: '/agent-cards', icon: FileJson, keywords: 'a2a json import validate' },
    { label: 'Dependency Graph', to: '/graph', icon: GitFork, keywords: 'blast radius upstream downstream' },
    { label: 'Machine Discovery', to: '/developers', icon: BookMarked, keywords: 'api docs orchestrator search_agents' },
  ] },
  { label: 'Management', items: [
    { label: 'Integrations', to: '/integrations', icon: Plug, keywords: 'aws foundry vertex kubernetes kong' },
    { label: 'Access Requests', to: '/access', icon: UserCheck, keywords: 'approve permissions' },
    { label: 'Governance', to: '/governance', icon: ShieldCheck, keywords: 'audit policy review' },
    { label: 'Activity', to: '/activity', icon: Activity, keywords: 'audit log events' },
  ] },
  { label: 'Settings', items: [{ label: 'Workspace Settings', to: '/settings', icon: Settings, keywords: 'reset theme' }] },
]
export const Waypoint = Waypoints
