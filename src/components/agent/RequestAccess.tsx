import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ShieldCheck } from 'lucide-react'
import type { Agent, Environment } from '@/domain/types'
import { Dialog, DialogContent, Field, Textarea, Select, Checkbox, Notice, KV } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { accessManagement } from '@/services'
import { authLabel, envLabel } from '@/lib/labels'
import { toast } from '@/components/ui/toast'

export function RequestAccessDialog({ agent, open, onOpenChange }: { agent: Agent; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [step, setStep] = useState(0)
  const [useCase, setUseCase] = useState('')
  const [perms, setPerms] = useState<string[]>([])
  const [env, setEnv] = useState<Environment>(agent.governance.allowedEnvironments[0] ?? 'staging')
  const [done, setDone] = useState<string | null>(null)
  const options = agent.auth.scopes.length ? agent.auth.scopes : ['invoke']
  const reset = () => { setStep(0); setUseCase(''); setPerms([]); setDone(null) }
  const submit = () => {
    const r = accessManagement.create({ agentId: agent.id, requester: 'Declan Keane', requesterTeam: 'AI Platform', useCase: useCase.trim(), permissions: perms, environment: env })
    setDone(r.id); setStep(3); toast('Access request submitted')
  }
  const titles = ['Review authentication', 'Intended use', 'Permissions', 'Submitted']
  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setTimeout(reset, 200) }}>
      <DialogContent title={`Request access to ${agent.name}`} description={`Step ${Math.min(step + 1, 3)} of 3 · ${titles[step]}`}>
        {step === 0 && (
          <div className="space-y-4">
            <dl className="rounded-lg border border-border px-3">
              <KV label="Mechanism">{authLabel[agent.auth.mechanism]}</KV>
              <KV label="Identity provider">{agent.auth.identityProvider}</KV>
              <KV label="Scopes">{agent.auth.scopes.length ? <span className="flex flex-wrap justify-end gap-1">{agent.auth.scopes.map((s) => <Badge key={s}>{s}</Badge>)}</span> : 'None declared'}</KV>
              <KV label="Data classification">{agent.governance.classification}</KV>
            </dl>
            {agent.auth.mechanism === 'unspecified' && <Notice tone="warn" title="Authentication is not documented">The owner has not published how callers authenticate. You can still request access and the owner will follow up.</Notice>}
            {agent.governance.approval === 'deprecated' && <Notice tone="warn" title="This agent is deprecated">New consumers should use a replacement. Requests may be rejected.</Notice>}
            <Notice><ShieldCheck className="mr-1 inline h-3.5 w-3.5" />This request is recorded in Declan. Runtime authorization is enforced by your identity provider and gateway, not by Declan.</Notice>
            <div className="flex justify-end"><Button variant="primary" onClick={() => setStep(1)}>Continue</Button></div>
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <Field label="Intended use case" hint="Explain what you will build and which data the agent will see." error={useCase.length > 0 && useCase.trim().length < 15 ? 'Please add a little more detail (15 characters or more).' : undefined}>
              <Textarea value={useCase} onChange={(e) => setUseCase(e.target.value)} placeholder="For example: the enterprise orchestrator will call this agent to answer revenue questions." autoFocus />
            </Field>
            <Field label="Environment"><Select value={env} onChange={(e) => setEnv(e.target.value as Environment)} className="w-full">{agent.governance.allowedEnvironments.map((e) => <option key={e} value={e}>{envLabel[e]}</option>)}</Select></Field>
            <div className="flex justify-between"><Button onClick={() => setStep(0)}>Back</Button><Button variant="primary" disabled={useCase.trim().length < 15} onClick={() => setStep(2)}>Continue</Button></div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <p className="text-[13px] text-muted">Select the permissions you need.</p>
            <div className="space-y-2.5 rounded-lg border border-border p-3">{options.map((o) => <Checkbox key={o} checked={perms.includes(o)} onChange={(v) => setPerms(v ? [...perms, o] : perms.filter((x) => x !== o))} label={<span className="mono">{o}</span>} />)}</div>
            {agent.governance.humanApproval && <Notice tone="warn" title="Human approval applies">{agent.governance.humanApprovalNote}</Notice>}
            <div className="flex justify-between"><Button onClick={() => setStep(1)}>Back</Button><Button variant="primary" disabled={perms.length === 0} onClick={submit}>Submit request</Button></div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-9 w-9 text-ok" />
            <div><p className="text-sm font-medium">Request submitted</p><p className="mt-1 text-[13px] text-muted">It is now pending review. Track it in Access Requests; an admin can approve or reject it there.</p></div>
            <p className="mono text-subtle">{done}</p>
            <div className="flex justify-center gap-2"><Button onClick={() => onOpenChange(false)}>Close</Button><Button variant="primary" asChild><Link to="/access">Track request</Link></Button></div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
