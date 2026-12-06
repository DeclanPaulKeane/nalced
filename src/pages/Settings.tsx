import { useState } from 'react'
import { Moon, RotateCcw, Sun } from 'lucide-react'
import { PageHeader, Card, CardHeader, KV, Select, Notice, Dialog, DialogContent, DialogClose } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { resetDemoData, setPrefs, useStore } from '@/state/store'
import { useTheme } from '@/hooks/useTheme'
import { toast } from '@/components/ui/toast'
import { useAgents } from '@/hooks/useData'

const SIMULATED = ['Agent invocation, streaming, latency and token counts (Playground)', 'Semantic search (keyword, synonym and weighted scoring; no embeddings)', 'Cloud connectors and discovery inventories (AWS AgentCore, Microsoft Foundry and others)', 'Gateway publishing and declarative configuration (no gateway is changed)', 'Health, evaluation results and observed dependencies', 'Access approvals (recorded locally; no credentials are issued)', 'Machine-discovery APIs (proposed interfaces, not implemented endpoints)']
const REAL = ['A2A Agent Card parsing and structural validation (v0.3.0)', 'Registration, editing and deletion of local agents, persisted in localStorage', 'Filtering, sorting, search ranking, command palette', 'Dependency graph traversal and blast-radius calculation', 'Theme, layout and routing']

export default function Settings() {
  const { theme, set } = useTheme()
  const prefs = useStore((s) => s.prefs)
  const agents = useAgents()
  const [confirm, setConfirm] = useState(false)
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Workspace Settings" description="Preferences for this browser. Nothing here is sent anywhere." />
      <div className="space-y-4">
        <Card><CardHeader title="Appearance" /><div className="flex items-center justify-between px-4 py-3"><span className="text-[13px]">Theme</span>
          <div className="flex rounded-md border border-border p-0.5" role="group" aria-label="Theme">{(['dark', 'light'] as const).map((t) => <button key={t} onClick={() => set(t)} aria-pressed={theme === t} className={`flex h-7 items-center gap-1.5 rounded px-2.5 text-xs capitalize ${theme === t ? 'bg-raised text-fg' : 'text-muted'}`}>{t === 'dark' ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}{t}</button>)}</div></div></Card>
        <Card><CardHeader title="Workspace" /><dl className="px-4 py-1"><KV label="Organization"><Select value={prefs.org} onChange={(e) => setPrefs({ org: e.target.value })}>{['Contoso Industries', 'Fabrikam Retail', 'Northwind Labs'].map((o) => <option key={o}>{o}</option>)}</Select></KV>
          <KV label="Role"><Select value={prefs.role} onChange={(e) => setPrefs({ role: e.target.value as 'admin' | 'developer' })}><option value="admin">Workspace admin</option><option value="developer">Developer</option></Select></KV>
          <KV label="Agents in catalog">{agents.length} ({agents.filter((a) => a.source === 'local').length} local)</KV></dl></Card>
        <Card><CardHeader title="Demo data" description="Remove everything you registered, reset access requests, integrations and activity." />
          <div className="p-4"><Button variant="danger" onClick={() => setConfirm(true)}><RotateCcw className="h-3.5 w-3.5" />Reset demo data</Button></div></Card>
        <Card><CardHeader title="What is real and what is simulated" /><div className="grid gap-4 p-4 md:grid-cols-2">
          <div><p className="mb-2 flex items-center gap-2 text-xs font-medium"><Badge tone="ok">Real</Badge>in this prototype</p><ul className="space-y-1.5 text-[13px] text-muted">{REAL.map((r) => <li key={r}>• {r}</li>)}</ul></div>
          <div><p className="mb-2 flex items-center gap-2 text-xs font-medium"><Badge tone="warn">Simulated</Badge></p><ul className="space-y-1.5 text-[13px] text-muted">{SIMULATED.map((r) => <li key={r}>• {r}</li>)}</ul></div></div></Card>
        <Notice>Declan has no backend. All data is mock data stored in this browser, and no credentials or secrets are collected.</Notice>
      </div>
      <Dialog open={confirm} onOpenChange={setConfirm}><DialogContent title="Reset demo data?" description="This cannot be undone.">
        <p className="text-[13px] text-muted">Locally registered agents, access decisions, sync history and chat history for this browser will be removed.</p>
        <div className="mt-5 flex justify-end gap-2"><DialogClose asChild><Button>Cancel</Button></DialogClose><Button variant="danger" onClick={() => { Object.keys(localStorage).filter((k) => k.startsWith('declan.chat.')).forEach((k) => localStorage.removeItem(k)); resetDemoData(); setConfirm(false); toast('Demo data reset') }}>Reset</Button></div></DialogContent></Dialog>
    </div>
  )
}
