import { lazy } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { Shell } from '@/components/layout/Shell'
import { TooltipProvider } from '@/components/ui/primitives'
import { Toaster } from '@/components/ui/toast'
import { Skeleton } from '@/components/ui/primitives'
import NotFound from '@/pages/NotFound'

const Overview = lazy(() => import('@/pages/Overview'))
const Discover = lazy(() => import('@/pages/Discover'))
const Catalog = lazy(() => import('@/pages/Catalog'))
const AgentDetail = lazy(() => import('@/pages/agent/AgentDetail'))
const Register = lazy(() => import('@/pages/Register'))
const McpRegistry = lazy(() => import('@/pages/Mcp'))
const McpDetail = lazy(() => import('@/pages/McpDetail'))
const Playground = lazy(() => import('@/pages/Playground'))
const AgentCards = lazy(() => import('@/pages/AgentCards'))
const Graph = lazy(() => import('@/pages/Graph'))
const Developers = lazy(() => import('@/pages/Developers'))
const Integrations = lazy(() => import('@/pages/Integrations'))
const IntegrationDetail = lazy(() => import('@/pages/IntegrationDetail'))
const ConnectWizard = lazy(() => import('@/pages/ConnectWizard'))
const Access = lazy(() => import('@/pages/Access'))
const Governance = lazy(() => import('@/pages/Governance'))
const Activity = lazy(() => import('@/pages/Activity'))
const Settings = lazy(() => import('@/pages/Settings'))

const Fallback = () => <div className="space-y-4"><Skeleton className="h-8 w-64" /><Skeleton className="h-40" /><Skeleton className="h-64" /></div>

export default function App() {
  return (
    <TooltipProvider>
      <HashRouter>
        <Routes>
            <Route element={<Shell fallback={<Fallback />} />}>
              <Route index element={<Overview />} />
              <Route path="discover" element={<Discover />} />
              <Route path="agents" element={<Catalog />} />
              <Route path="agents/new" element={<Register />} />
              <Route path="agents/:id/edit" element={<Register />} />
              <Route path="agents/:id/:tab?" element={<AgentDetail />} />
              <Route path="mcp" element={<McpRegistry />} />
              <Route path="mcp/:id" element={<McpDetail />} />
              <Route path="playground" element={<Playground />} />
              <Route path="agent-cards" element={<AgentCards />} />
              <Route path="graph" element={<Graph />} />
              <Route path="developers" element={<Developers />} />
              <Route path="integrations" element={<Integrations />} />
              <Route path="integrations/:id/connect" element={<ConnectWizard />} />
              <Route path="integrations/:id" element={<IntegrationDetail />} />
              <Route path="access" element={<Access />} />
              <Route path="governance" element={<Governance />} />
              <Route path="activity" element={<Activity />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
      </HashRouter>
      <Toaster />
    </TooltipProvider>
  )
}
