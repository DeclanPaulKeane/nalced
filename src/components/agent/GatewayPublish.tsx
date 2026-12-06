import { useMemo, useState } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import type { Agent } from '@/domain/types'
import { Dialog, DialogContent, Field, Input, Select, Notice, Checkbox } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'
import { Simulated } from '@/components/ui/badge'
import { CodeBlock } from '@/components/ui/code'
import { gatewayManagement } from '@/services'
import { toast } from '@/components/ui/toast'

export function GatewayPublishDialog({ agent, open, onOpenChange }: { agent: Agent; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [rate, setRate] = useState(120)
  const [auth, setAuth] = useState<'oauth2' | 'key-auth' | 'mtls'>('oauth2')
  const [acl, setAcl] = useState<string[]>(['agents-consumers'])
  const [phase, setPhase] = useState<'config' | 'running' | 'done'>('config')
  const [steps, setSteps] = useState<string[]>([])
  const plan = useMemo(() => gatewayManagement.preview(agent, { rateLimit: rate, auth, acl }), [agent, rate, auth, acl])
  const run = async () => {
    setPhase('running')
    const r = await gatewayManagement.publish(agent, plan)
    setSteps(r.steps); setPhase('done'); toast('Published to gateway (simulated)')
  }
  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setTimeout(() => setPhase('config'), 200) }}>
      <DialogContent wide title={`Publish ${agent.name} to gateway`} description="Declan is the control plane. The gateway enforces policy at runtime.">
        <div className="mb-4 flex items-center gap-2"><Simulated label="Simulated: no gateway is changed" /></div>
        {phase === 'config' && (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-4">
              <Field label="Authentication policy"><Select value={auth} onChange={(e) => setAuth(e.target.value as typeof auth)} className="w-full"><option value="oauth2">OpenID Connect / OAuth 2.0</option><option value="key-auth">API key</option><option value="mtls">Mutual TLS</option></Select></Field>
              <Field label="Rate limit (requests per minute, per consumer)"><Input type="number" min={1} max={100000} value={rate} onChange={(e) => setRate(Math.max(1, Number(e.target.value) || 1))} /></Field>
              <div><p className="mb-2 text-xs font-medium text-muted">Access control (consumer groups)</p><div className="space-y-2">
                {['agents-consumers', 'finance-team', 'platform-team', 'orchestrators'].map((g) => <Checkbox key={g} checked={acl.includes(g)} onChange={(v) => setAcl(v ? [...acl, g] : acl.filter((x) => x !== g))} label={<span className="mono">{g}</span>} />)}</div></div>
              <Notice>Gateway-managed endpoint: <span className="mono text-fg">{plan.route}</span></Notice>
            </div>
            <div><p className="mb-2 text-xs font-medium text-muted">Illustrative declarative configuration (decK format)</p><CodeBlock code={plan.yaml} lang="yaml" title="kong.yaml" filename={`${agent.id}-kong.yaml`} maxHeight={320} /></div>
          </div>
        )}
        {phase === 'running' && <div className="flex flex-col items-center gap-3 py-10"><Loader2 className="h-6 w-6 animate-spin text-accent" /><p className="text-[13px] text-muted">Applying configuration to Kong Gateway · prod-eu…</p></div>}
        {phase === 'done' && (
          <div className="space-y-3 py-2"><ul className="space-y-2">{steps.map((s) => <li key={s} className="flex items-center gap-2 text-[13px]"><CheckCircle2 className="h-4 w-4 text-ok" />{s}</li>)}</ul>
            <Notice tone="ok" title="Done (simulated)">The managed endpoint <span className="mono text-fg">{plan.route}</span> is now shown on the agent. In a real deployment this step would call the gateway Admin or Konnect API.</Notice></div>
        )}
        <div className="mt-5 flex justify-end gap-2">
          {phase === 'config' && <><Button onClick={() => onOpenChange(false)}>Cancel</Button><Button variant="primary" disabled={acl.length === 0} onClick={run}>Publish to gateway</Button></>}
          {phase === 'done' && <Button variant="primary" onClick={() => onOpenChange(false)}>Close</Button>}
        </div>
      </DialogContent>
    </Dialog>
  )
}
