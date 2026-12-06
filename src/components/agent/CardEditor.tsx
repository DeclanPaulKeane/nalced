import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, AlertTriangle, XCircle, Pencil, Eye } from 'lucide-react'
import type { AgentCard } from '@/domain/types'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea, Switch, Select } from '@/components/ui/primitives'
import { CodeBlock, CopyButton } from '@/components/ui/code'
import { validateAgentCard, type ValidationResult } from '@/lib/a2a'
import { download } from '@/lib/utils'
import { toast } from '@/components/ui/toast'

export function ValidationPanel({ result }: { result: ValidationResult }) {
  return (
    <div className="space-y-2 rounded-lg border border-border bg-surface p-3 text-[12.5px]" role="status">
      <div className="flex items-center gap-2 font-medium">
        {result.valid ? <CheckCircle2 className="h-4 w-4 text-ok" /> : <XCircle className="h-4 w-4 text-bad" />}
        {result.valid ? 'Valid A2A 0.3.0 Agent Card' : `${result.errors.length} error${result.errors.length === 1 ? '' : 's'}`}
        {result.warnings.length > 0 && <span className="ml-auto flex items-center gap-1 text-xs font-normal text-warn"><AlertTriangle className="h-3 w-3" />{result.warnings.length} warning{result.warnings.length === 1 ? '' : 's'}</span>}
      </div>
      {[...result.errors.map((i) => ({ ...i, t: 'e' })), ...result.warnings.map((i) => ({ ...i, t: 'w' }))].map((i, k) => (
        <p key={k} className="flex gap-2 text-muted"><span className={i.t === 'e' ? 'text-bad' : 'text-warn'}>{i.t === 'e' ? '✕' : '!'}</span><span><span className="mono text-fg">{i.path}</span> {i.message}</span></p>
      ))}
      <p className="border-t border-border pt-2 text-[11.5px] text-subtle">Structural check against the published v0.3.0 schema. It does not fetch the agent or prove interoperability.</p>
    </div>
  )
}

export function CardEditor({ card, filename, versions, version, onVersion, onSave, saveLabel = 'Save changes', readOnlyReason }: {
  card: AgentCard; filename: string; versions?: string[]; version?: string; onVersion?: (v: string) => void
  onSave?: (c: AgentCard) => void; saveLabel?: string; readOnlyReason?: string
}) {
  const [mode, setMode] = useState<'view' | 'json' | 'form'>('view')
  const [text, setText] = useState(JSON.stringify(card, null, 2))
  useEffect(() => { setText(JSON.stringify(card, null, 2)) }, [card])
  const parsed = useMemo(() => { try { return { value: JSON.parse(text) as AgentCard, error: null as string | null } } catch (e) { return { value: null, error: (e as Error).message } } }, [text])
  const result = useMemo<ValidationResult>(() => parsed.error ? { valid: false, errors: [{ path: '$', message: `Invalid JSON: ${parsed.error}` }], warnings: [] } : validateAgentCard(parsed.value), [parsed])
  const dirty = text !== JSON.stringify(card, null, 2)
  const setField = (patch: Partial<AgentCard>) => { if (parsed.value) setText(JSON.stringify({ ...parsed.value, ...patch }, null, 2)) }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-md border border-border p-0.5" role="group" aria-label="Mode">
            <button onClick={() => setMode('view')} aria-pressed={mode === 'view'} className={`flex h-6 items-center gap-1 rounded px-2 text-xs ${mode === 'view' ? 'bg-raised text-fg' : 'text-muted'}`}><Eye className="h-3 w-3" />View</button>
            <button onClick={() => setMode('json')} aria-pressed={mode === 'json'} className={`flex h-6 items-center gap-1 rounded px-2 text-xs ${mode === 'json' ? 'bg-raised text-fg' : 'text-muted'}`}><Pencil className="h-3 w-3" />Edit JSON</button>
            <button onClick={() => setMode('form')} aria-pressed={mode === 'form'} className={`flex h-6 items-center gap-1 rounded px-2 text-xs ${mode === 'form' ? 'bg-raised text-fg' : 'text-muted'}`}>Edit form</button>
          </div>
          {versions && <Select value={version} onChange={(e) => onVersion?.(e.target.value)} aria-label="Card version" className="w-36">{versions.map((v) => <option key={v} value={v}>Version {v}</option>)}</Select>}
          <div className="ml-auto flex gap-2">
            <CopyButton text={text} label="Copy JSON" />
            <Button size="sm" onClick={() => download(filename, text)}>Download JSON</Button>
          </div>
        </div>
        {mode === 'view' && <CodeBlock code={JSON.stringify(card, null, 2)} lang="json" title="agent-card.json" maxHeight={560} noCopy />}
        {mode === 'json' && <Textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} aria-label="Agent Card JSON" className="mono min-h-[420px] leading-relaxed" />}
        {mode === 'form' && parsed.value && (
          <div className="space-y-4 rounded-lg border border-border bg-surface p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name"><Input value={parsed.value.name ?? ''} onChange={(e) => setField({ name: e.target.value })} /></Field>
              <Field label="Version"><Input value={parsed.value.version ?? ''} onChange={(e) => setField({ version: e.target.value })} /></Field>
            </div>
            <Field label="Description"><Textarea value={parsed.value.description ?? ''} onChange={(e) => setField({ description: e.target.value })} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Endpoint URL"><Input value={parsed.value.url ?? ''} onChange={(e) => setField({ url: e.target.value })} /></Field>
              <Field label="Preferred transport"><Select value={parsed.value.preferredTransport ?? 'JSONRPC'} onChange={(e) => setField({ preferredTransport: e.target.value as AgentCard['preferredTransport'] })} className="w-full"><option>JSONRPC</option><option>GRPC</option><option>HTTP+JSON</option></Select></Field>
            </div>
            <label className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-[13px]">Streaming<Switch checked={!!parsed.value.capabilities?.streaming} onCheckedChange={(v) => setField({ capabilities: { ...parsed.value!.capabilities, streaming: v } })} label="Streaming" /></label>
            <div className="space-y-3"><p className="text-xs font-medium text-muted">Skills</p>
              {(parsed.value.skills ?? []).map((s, i) => (
                <div key={i} className="grid gap-2 rounded-md border border-border p-3 sm:grid-cols-[160px_1fr]">
                  <Input value={s.name} aria-label={`Skill ${i + 1} name`} onChange={(e) => setField({ skills: parsed.value!.skills.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
                  <Input value={s.description} aria-label={`Skill ${i + 1} description`} onChange={(e) => setField({ skills: parsed.value!.skills.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)) })} />
                </div>))}
            </div>
          </div>
        )}
        {mode === 'form' && !parsed.value && <p className="text-sm text-bad">Fix the JSON in the editor before using the form.</p>}
        {mode !== 'view' && (
          <div className="flex items-center gap-2">
            {onSave && !readOnlyReason && <Button variant="primary" size="sm" disabled={!result.valid || !dirty} onClick={() => { onSave(parsed.value!); toast('Agent Card saved') }}>{saveLabel}</Button>}
            {dirty && <Button size="sm" onClick={() => setText(JSON.stringify(card, null, 2))}>Discard edits</Button>}
            {readOnlyReason && <span className="text-xs text-muted">{readOnlyReason}</span>}
          </div>
        )}
      </div>
      <div className="space-y-3"><ValidationPanel result={result} /></div>
    </div>
  )
}
