import { Bot, Boxes, BookOpen, BarChart3, Cloud, ClipboardCheck, Database, FileBarChart, FileSignature, GitBranch, Headset, KanbanSquare, Library, LifeBuoy, LineChart, Network, PieChart, Server, ShieldAlert, ShoppingCart, Snowflake, Telescope, TrendingUp, Users, Workflow } from 'lucide-react'
import type { LucideProps } from 'lucide-react'
import type { ComponentType } from 'react'

const map: Record<string, ComponentType<LucideProps>> = { Bot, Boxes, BookOpen, BarChart3, Cloud, ClipboardCheck, Database, FileBarChart, FileSignature, GitBranch, Headset, KanbanSquare, Library, LifeBuoy, LineChart, Network, PieChart, Server, ShieldAlert, ShoppingCart, Snowflake, Telescope, TrendingUp, Users, Workflow }
export function NamedIcon({ name, ...p }: { name: string } & LucideProps) {
  const I = map[name] ?? Bot
  return <I {...p} />
}
export function IconTile({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const s = { sm: 'h-7 w-7', md: 'h-9 w-9', lg: 'h-12 w-12' }[size]
  const i = { sm: 'h-3.5 w-3.5', md: 'h-4 w-4', lg: 'h-6 w-6' }[size]
  return <div className={`flex ${s} shrink-0 items-center justify-center rounded-lg border border-border bg-raised text-accent`}><NamedIcon name={name} className={i} /></div>
}
