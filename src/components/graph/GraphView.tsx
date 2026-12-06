import { memo, useEffect, useMemo } from 'react'
import { Background, BackgroundVariant, Controls, Handle, MarkerType, MiniMap, Position, ReactFlow, useNodesState, useReactFlow, ReactFlowProvider, type Edge, type Node, type NodeProps } from '@xyflow/react'
import { Bot, Boxes, Brain, Cloud, Database, Globe, Network } from 'lucide-react'
import type { GEdge, GNode, NodeKind } from '@/lib/graph'
import { cn } from '@/lib/utils'

const kindStyle: Record<NodeKind, { icon: typeof Bot; cls: string; label: string }> = {
  agent: { icon: Bot, cls: 'text-accent border-accent/40', label: 'Agent' },
  mcp: { icon: Boxes, cls: 'text-ok border-ok/40', label: 'MCP' },
  api: { icon: Globe, cls: 'text-warn border-warn/40', label: 'API' },
  llm: { icon: Brain, cls: 'text-[hsl(280_70%_65%)] border-[hsl(280_70%_65%/0.4)]', label: 'LLM' },
  data: { icon: Database, cls: 'text-[hsl(190_70%_50%)] border-[hsl(190_70%_50%/0.4)]', label: 'Data' },
  gateway: { icon: Network, cls: 'text-bad border-bad/40', label: 'Gateway' },
}
export const kindList = Object.entries(kindStyle).map(([k, v]) => ({ kind: k as NodeKind, ...v }))

interface NData extends Record<string, unknown> { g: GNode; state: 'normal' | 'selected' | 'related' | 'dim' }
const GNodeView = memo(({ data }: NodeProps<Node<NData>>) => {
  const { g, state } = data
  const k = kindStyle[g.kind]
  return (
    <div className={cn('w-[230px] rounded-lg border bg-surface px-3 py-2.5 shadow-sm transition-all', k.cls.split(' ').filter((c) => c.startsWith('border')).join(' '),
      state === 'selected' && 'ring-2 ring-accent shadow-lg', state === 'dim' && 'opacity-25', state === 'related' && 'border-opacity-100')}>
      <Handle type="target" position={Position.Left} className="!h-1.5 !w-1.5 !border-0 !bg-subtle" />
      <div className="flex items-center gap-2.5">
        <div className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-raised', k.cls.split(' ').filter((c) => c.startsWith('text')).join(' '))}><k.icon className="h-3.5 w-3.5" /></div>
        <div className="min-w-0"><p className="truncate text-[12.5px] font-medium text-fg">{g.label}</p><p className="truncate text-[11px] text-muted">{k.label} · {g.sub}</p></div>
      </div>
      <Handle type="source" position={Position.Right} className="!h-1.5 !w-1.5 !border-0 !bg-subtle" />
    </div>
  )
})
GNodeView.displayName = 'GNodeView'
const nodeTypes = { g: GNodeView }

function Inner({ nodes: gn, edges: ge, selectedId, onSelect, highlight, fitKey, minimap, height }: Props) {
  const { fitView } = useReactFlow()
  const rfNodes = useMemo<Node<NData>[]>(() => gn.map((g) => ({
    id: g.id, type: 'g', position: { x: g.x, y: g.y }, data: { g, state: g.id === selectedId ? 'selected' : !highlight ? 'normal' : highlight.has(g.id) ? 'related' : 'dim' },
  })), [gn, selectedId, highlight])
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<NData>>(rfNodes)
  useEffect(() => { setNodes(rfNodes) }, [rfNodes, setNodes])
  const edges = useMemo<Edge[]>(() => ge.map((e) => {
    const on = !highlight || (highlight.has(e.source) && highlight.has(e.target))
    return {
      id: e.id, source: e.source, target: e.target, animated: !!highlight && on && e.origin !== 'declared',
      style: { stroke: on && highlight ? 'hsl(var(--accent))' : 'hsl(var(--subtle))', strokeWidth: on && highlight ? 1.8 : 1.2, strokeDasharray: e.origin === 'observed' ? '5 4' : undefined, opacity: on ? 1 : 0.15 },
      markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14, color: on && highlight ? 'hsl(239 84% 68%)' : 'hsl(240 5% 44%)' },
    }
  }), [ge, highlight])
  useEffect(() => { const t = setTimeout(() => fitView({ padding: 0.15, duration: 250 }), 60); return () => clearTimeout(t) }, [fitKey, fitView])
  return (
    <div style={{ height }} className="w-full">
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onNodeClick={(_, n) => onSelect?.(n.id)} onPaneClick={() => onSelect?.(null)}
        fitView minZoom={0.2} maxZoom={1.6} nodesConnectable={false} proOptions={{ hideAttribution: true }}>
        <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="hsl(var(--border))" />
        <Controls showInteractive={false} />
        {minimap && <MiniMap pannable zoomable nodeColor={() => 'hsl(var(--subtle))'} maskColor="hsl(var(--bg) / 0.7)" />}
      </ReactFlow>
    </div>
  )
}
interface Props { nodes: GNode[]; edges: GEdge[]; selectedId?: string | null; onSelect?: (id: string | null) => void; highlight?: Set<string> | null; fitKey?: string | number; minimap?: boolean; height: number | string }
export function GraphView(p: Props) { return <ReactFlowProvider><Inner {...p} /></ReactFlowProvider> }
export const CloudIcon = Cloud
