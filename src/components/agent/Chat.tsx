import { useEffect, useMemo, useRef, useState } from 'react'
import { Eraser, Send, Square } from 'lucide-react'
import type { Agent } from '@/domain/types'
import { Button } from '@/components/ui/button'
import { Badge, Simulated } from '@/components/ui/badge'
import { Notice, Select, Tabs, TabsContent, TabsList, TabsTrigger, EmptyState } from '@/components/ui/primitives'
import { CodeBlock } from '@/components/ui/code'
import { agentInvocation } from '@/services'
import { cn, uid } from '@/lib/utils'
import { MessageSquare } from 'lucide-react'

interface Msg {
  id: string; role: 'user' | 'agent'; text: string; state?: string; skillId?: string
  artifacts?: { name: string; mime: string; content: string }[]
  latencyMs?: number; tokens?: { input: number; output: number }
}
const key = (id: string) => `declan.chat.${id}`
const load = (id: string): Msg[] => { try { return JSON.parse(localStorage.getItem(key(id)) ?? '[]') } catch { return [] } }

function payloads(agent: Agent, user: Msg, reply?: Msg) {
  const a2a = agent.a2aCompatible
  const req = a2a
    ? { jsonrpc: '2.0', id: user.id, method: 'message/stream', params: { message: { kind: 'message', messageId: user.id, role: 'user', parts: [{ kind: 'text', text: user.text }], metadata: user.skillId ? { skillId: user.skillId } : undefined } } }
    : { native: agent.nativeInterface.invocation, input: { text: user.text, sessionId: 'sim-session' } }
  const res = reply && (a2a
    ? { jsonrpc: '2.0', id: user.id, result: { kind: 'task', id: `task-${reply.id}`, contextId: 'ctx-sim', status: { state: reply.state ?? 'working', timestamp: new Date().toISOString() },
        artifacts: reply.artifacts?.map((x, i) => ({ artifactId: `art-${i}`, name: x.name, parts: [{ kind: 'text', text: x.content }] })),
        history: [{ kind: 'message', role: 'agent', messageId: reply.id, parts: [{ kind: 'text', text: reply.text }] }] } }
    : { output: { text: reply.text }, status: reply.state })
  return { req, res }
}

export function Chat({ agent, initialSkill, initialPrompt }: { agent: Agent; initialSkill?: string; initialPrompt?: string }) {
  const [msgs, setMsgs] = useState<Msg[]>(() => load(agent.id))
  const [input, setInput] = useState(initialPrompt ?? '')
  const [skill, setSkill] = useState(initialSkill ?? agent.skills[0]?.id ?? '')
  const [busy, setBusy] = useState(false)
  const [sel, setSel] = useState<string | null>(null)
  const abort = useRef<AbortController | null>(null)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { try { localStorage.setItem(key(agent.id), JSON.stringify(msgs.slice(-40))) } catch { /* ignore */ } }, [msgs, agent.id])
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [msgs])
  useEffect(() => { if (initialPrompt) setInput(initialPrompt) }, [initialPrompt])
  useEffect(() => { if (initialSkill) setSkill(initialSkill) }, [initialSkill])
  const skillObj = agent.skills.find((s) => s.id === skill)
  const selMsg = msgs.find((m) => m.id === sel) ?? [...msgs].reverse().find((m) => m.role === 'agent')
  const pair = useMemo(() => {
    if (!selMsg) return null
    const i = msgs.findIndex((m) => m.id === selMsg.id)
    const user = [...msgs.slice(0, i)].reverse().find((m) => m.role === 'user')
    return user ? payloads(agent, user, selMsg) : null
  }, [msgs, selMsg, agent])

  async function send(text: string) {
    if (!text.trim() || busy) return
    const user: Msg = { id: uid('m'), role: 'user', text: text.trim(), skillId: skill }
    const reply: Msg = { id: uid('m'), role: 'agent', text: '', state: 'submitted', skillId: skill }
    setMsgs((m) => [...m, user, reply]); setInput(''); setBusy(true); setSel(reply.id)
    const ac = new AbortController(); abort.current = ac
    try {
      for await (const ev of agentInvocation.invoke(agent, user.text, { skillId: skill, signal: ac.signal })) {
        setMsgs((ms) => ms.map((m) => {
          if (m.id !== reply.id) return m
          if (ev.type === 'status') return { ...m, state: ev.state }
          if (ev.type === 'token') return { ...m, text: m.text + ev.text }
          if (ev.type === 'artifact') return { ...m, artifacts: [...(m.artifacts ?? []), ev.artifact!] }
          return { ...m, latencyMs: ev.latencyMs, tokens: ev.tokens }
        }))
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') setMsgs((ms) => ms.map((m) => (m.id === reply.id ? { ...m, state: 'canceled' } : m)))
      else setMsgs((ms) => ms.map((m) => (m.id === reply.id ? { ...m, state: 'failed', text: m.text + '\n\nSimulated failure: ' + (e as Error).message } : m)))
    } finally { setBusy(false); abort.current = null }
  }

  const examples = agent.skills.flatMap((s) => s.examples.map((e) => ({ s: s.id, e }))).slice(0, 4)
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
      <div className="flex min-h-[520px] flex-col rounded-lg border border-border bg-surface">
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
          <Simulated label="Simulated responses" />
          <span className="text-xs text-muted">{agent.name} is not contacted. Latency and tokens are generated.</span>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={() => { setMsgs([]); setSel(null) }} disabled={busy || msgs.length === 0}><Eraser className="h-3.5 w-3.5" />Clear</Button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
          {msgs.length === 0 && (
            <div className="mx-auto max-w-md py-8 text-center">
              <MessageSquare className="mx-auto mb-3 h-6 w-6 text-subtle" />
              <p className="text-sm font-medium">Try {agent.name}</p>
              <p className="mt-1 text-xs text-muted">Pick a skill and an example, or write your own prompt.</p>
              <div className="mt-4 flex flex-col gap-1.5">{examples.map((x) => <button key={x.e} onClick={() => { setSkill(x.s); setInput(x.e) }} className="rounded-md border border-border px-3 py-2 text-left text-[12.5px] text-muted transition-colors hover:border-accent/40 hover:text-fg">{x.e}</button>)}</div>
            </div>
          )}
          {msgs.map((m) => (
            <div key={m.id} className={cn('flex', m.role === 'user' && 'justify-end')}>
              <div onClick={() => m.role === 'agent' && setSel(m.id)} className={cn('max-w-[88%] rounded-xl px-3.5 py-2.5 text-[13px]', m.role === 'user' ? 'bg-accent text-accent-fg' : cn('cursor-pointer border bg-bg', sel === m.id || (!sel && m.id === selMsg?.id) ? 'border-accent/40' : 'border-border'))}>
                {m.role === 'agent' && <div className="mb-1.5 flex items-center gap-2"><Badge tone={m.state === 'completed' ? 'ok' : m.state === 'failed' || m.state === 'canceled' ? 'bad' : 'accent'} dot>{m.state}</Badge><span className="text-[10.5px] uppercase tracking-wide text-warn">simulated</span></div>}
                <p className="whitespace-pre-wrap leading-relaxed">{m.text}{busy && m.id === msgs[msgs.length - 1]?.id && m.state === 'working' && <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-blink bg-accent" />}</p>
                {m.artifacts?.map((a) => <div key={a.name} className="mt-2.5"><p className="mb-1 text-[11px] text-muted">Artifact · {a.name}</p><CodeBlock code={a.content} lang="json" noCopy /></div>)}
                {m.role === 'agent' && m.latencyMs && <p className="mono mt-2 text-subtle">{m.latencyMs} ms · {m.tokens?.input} in / {m.tokens?.output} out tokens (simulated)</p>}
              </div>
            </div>
          ))}
          <div ref={end} />
        </div>
        <form className="border-t border-border p-3" onSubmit={(e) => { e.preventDefault(); send(input) }}>
          <div className="mb-2 flex items-center gap-2"><span className="text-xs text-muted">Skill</span>
            <Select value={skill} onChange={(e) => setSkill(e.target.value)} aria-label="Skill" className="w-56">{agent.skills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
            {skillObj && <span className="hidden truncate text-xs text-subtle md:block">{skillObj.inputModes.join(', ')}</span>}</div>
          <div className="flex gap-2">
            <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }} rows={2} aria-label="Message" placeholder="Write a message. Enter to send, Shift+Enter for a new line."
              className="min-h-[44px] flex-1 resize-none rounded-md border border-border bg-bg px-3 py-2 text-[13px] placeholder:text-subtle focus-visible:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20" />
            {busy ? <Button onClick={() => abort.current?.abort()} aria-label="Stop"><Square className="h-3.5 w-3.5" /></Button> : <Button variant="primary" type="submit" disabled={!input.trim()} aria-label="Send"><Send className="h-3.5 w-3.5" /></Button>}
          </div>
        </form>
      </div>
      <div className="min-w-0">
        <Tabs defaultValue="req">
          <TabsList><TabsTrigger value="req">Request</TabsTrigger><TabsTrigger value="res">Response</TabsTrigger><TabsTrigger value="task">Task</TabsTrigger></TabsList>
          {!pair ? <div className="pt-4"><EmptyState icon={MessageSquare} title="No exchange yet" description="Send a message to inspect the raw protocol payloads." /></div> : (<>
            <TabsContent value="req"><CodeBlock code={JSON.stringify(pair.req, null, 2)} lang="json" title={agent.a2aCompatible ? 'A2A 0.3.0 · message/stream (illustrative)' : 'Native request (illustrative)'} maxHeight={420} /></TabsContent>
            <TabsContent value="res"><CodeBlock code={JSON.stringify(pair.res, null, 2)} lang="json" title="Response (simulated)" maxHeight={420} /></TabsContent>
            <TabsContent value="task"><div className="space-y-2 rounded-lg border border-border p-3 text-[13px]">
              <div className="flex justify-between"><span className="text-muted">State</span><Badge tone="accent" dot>{selMsg?.state}</Badge></div>
              <div className="flex justify-between"><span className="text-muted">Latency</span><span className="mono">{selMsg?.latencyMs ? `${selMsg.latencyMs} ms` : '…'}</span></div>
              <div className="flex justify-between"><span className="text-muted">Tokens (in / out)</span><span className="mono">{selMsg?.tokens ? `${selMsg.tokens.input} / ${selMsg.tokens.output}` : '…'}</span></div>
              <div className="flex justify-between"><span className="text-muted">Artifacts</span><span className="mono">{selMsg?.artifacts?.length ?? 0}</span></div>
              <p className="border-t border-border pt-2 text-xs text-subtle">All values are simulated. States follow the A2A task lifecycle: submitted, working, completed.</p></div></TabsContent>
          </>)}
        </Tabs>
        {!agent.a2aCompatible && <Notice className="mt-3" tone="warn" title="Native interface">This agent does not speak A2A. The inspector shows an illustrative native payload.</Notice>}
      </div>
    </div>
  )
}
