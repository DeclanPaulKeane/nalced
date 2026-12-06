import { useSearchParams } from 'react-router-dom'
import { PageHeader, Select, Notice } from '@/components/ui/primitives'
import { Chat } from '@/components/agent/Chat'
import { useAgents } from '@/hooks/useData'

export default function Playground() {
  const agents = useAgents()
  const [p, setP] = useSearchParams()
  const id = p.get('agent') ?? 'financial-analysis'
  const agent = agents.find((a) => a.id === id) ?? agents[0]
  return (
    <div>
      <PageHeader title="Playground" description="Try any registered agent. Responses are simulated by Declan and no agent is contacted."
        actions={<Select value={agent.id} onChange={(e) => setP({ agent: e.target.value })} aria-label="Agent" className="w-72">{agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select>} />
      <Notice className="mb-4" title="Why simulated?">A browser-only prototype cannot call private agents or hold credentials. The invocation service is an interface, so a real client can replace the mock later.</Notice>
      <Chat key={agent.id} agent={agent} initialSkill={p.get('skill') ?? undefined} initialPrompt={p.get('prompt') ?? undefined} />
    </div>
  )
}
