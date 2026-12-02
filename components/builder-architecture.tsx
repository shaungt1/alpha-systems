"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Background, Controls, Handle, Position, ReactFlow, useReactFlow, type Edge, type Node, type NodeProps } from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { BuilderIcon } from "./builder-icons"
import type { Architecture, Entity } from "@/lib/builder-architecture"

type ArchitectureNode = Node<{ entity: Entity }, "entity">
type ArchitectureGroup = Node<{ title: string; icon: string }, "section">
type GraphNode = ArchitectureNode | ArchitectureGroup

function EntityNode({ data, selected }: NodeProps<ArchitectureNode>) {
  return <div className="architecture-node" data-kind={data.entity.kind} data-selected={selected}>
    <Handle type="target" position={Position.Top} />
    <span className="purpose-icon"><BuilderIcon name={data.entity.icon} /></span>
    <strong>{data.entity.label}</strong>
    <Handle type="source" position={Position.Bottom} />
    <Handle type="source" id="component-out" position={Position.Right} />
    <Handle type="target" id="component-in" position={Position.Left} />
  </div>
}

function GroupNode({ data }: NodeProps<ArchitectureGroup>) {
  return <div className="architecture-group-heading"><BuilderIcon name={data.icon} />{data.title}</div>
}

const nodeTypes = { entity: EntityNode, section: GroupNode }
const nodeWidth = 220
const nodeHeight = 86

function layout(architecture: Architecture, paused: boolean) {
  const nodes: GraphNode[] = []
  const edges: Edge[] = []
  function add(entity: Entity, x: number, y: number, parentId?: string) {
    nodes.push({ id: entity.id, type: "entity", data: { entity }, position: { x, y }, style: { width: nodeWidth }, parentId, extent: parentId ? "parent" : undefined })
  }
  function connect(source: string, target: string, label?: string, component = false) {
    edges.push({
      id: `${source}>${target}`, source, target, type: "smoothstep", animated: !paused, label,
      sourceHandle: component ? "component-out" : undefined,
      targetHandle: component ? "component-in" : undefined,
    })
  }
  const root = architecture.purpose.id
  const industry = architecture.context.find((entity) => entity.id === "industry")
  const idea = architecture.context.find((entity) => entity.id === "idea")
  if (industry) {
    add(industry, 145, 0)
    connect(industry.id, root, industry.relationship)
  }
  add(architecture.purpose, 145, industry ? 124 : 0)
  if (idea) {
    add(idea, 400, industry ? 246 : 120)
    connect(root, idea.id, idea.relationship)
  }
  let top = (industry ? 245 : 120) + (idea ? 112 : 0)
  let prior = root
  for (const section of architecture.sections.filter((item) => item.entities.length)) {
    const parentId = `section/${section.id}`
    let y = 100
    const hub: Entity = {
      id: `${parentId}/hub`, label: section.id === "target" && root === "new-product" ? "Build" : section.title,
      icon: section.icon, kind: "context", components: [], definition: "Groups the customer’s selections for this part of the project.", relationship: "Informs design",
    }
    const start = nodes.length
    add(hub, 145, 32, parentId)
    connect(prior, hub.id)
    for (const entity of section.entities) {
      const children = entity.components.length
      add(entity, children ? 18 : 145, y + 24, parentId)
      connect(hub.id, entity.id, section.entities.length === 1 ? entity.relationship : undefined)
      for (const [index, component] of entity.components.entries()) {
        const id = `${entity.id}/component/${index}`
        add({ ...component, id, components: [], kind: "context", definition: "A potential engineering consideration associated with this selection.", relationship: "May involve" }, 278, y + 24 + index * nodeHeight, parentId)
        connect(entity.id, id, index === 0 ? "May involve" : undefined, true)
      }
      y += Math.max(1, children) * nodeHeight + 28
    }
    nodes.splice(start, 0, { id: parentId, type: "section", selectable: false, data: { title: section.title, icon: section.icon }, position: { x: 0, y: top }, style: { width: 518, height: y + 12 } })
    top += y + 75
    prior = hub.id
  }
  return { nodes, edges }
}

function FitArchitecture({ root, entities, followChanges, section }: { root: string; entities: string[]; followChanges: boolean; section: string }) {
  const { fitView, getNodes } = useReactFlow()
  const previous = useRef<{ root: string; entities: string[]; section: string } | null>(null)
  useEffect(() => {
    const last = previous.current
    const added = last?.root === root ? entities.find((id) => !last.entities.includes(id)) : undefined
    const removed = last?.root === root && last.entities.some((id) => !entities.includes(id))
    if (last?.root === root && last.section === section && (!followChanges || (!added && !removed))) return
    const focus = added ?? (removed ? entities.at(-1) : undefined) ?? root
    const frame = requestAnimationFrame(() => {
      previous.current = { root, entities, section }
      const scope = followChanges
        ? getNodes().filter(({ id }) => id === focus || id.startsWith(`${focus}/component/`))
        : section ? getNodes().filter(({ id }) => id === `section/${section}`) : undefined
      void fitView({ nodes: scope, padding: .24, maxZoom: .85 })
    })
    return () => cancelAnimationFrame(frame)
  }, [root, entities, followChanges, fitView, getNodes, section])
  return null
}

export function ArchitectureCanvas({ architecture, paused, followChanges = false }: { architecture: Architecture; paused: boolean; followChanges?: boolean }) {
  const { nodes, edges } = useMemo(() => layout(architecture, paused), [architecture, paused])
  const entityIds = useMemo(() => [...architecture.context, ...architecture.sections.flatMap(({ entities }) => entities)].map(({ id }) => id), [architecture])
  const [inspected, setInspected] = useState("")
  const [section, setSection] = useState("")
  const selected = nodes.find((node): node is ArchitectureNode => node.type === "entity" && node.id === inspected)?.data.entity
  return <>
    {!followChanges && <label className="architecture-scope">Diagram section
      <select value={section} onChange={(event) => setSection(event.target.value)}>
        <option value="">Overview</option>
        {architecture.sections.filter(({ entities }) => entities.length).map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
      </select>
    </label>}
    <div className="architecture-canvas" aria-label="Interactive project architecture">
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes}
        proOptions={{ hideAttribution: true }}
        onNodeClick={(_, node) => setInspected(node.id)} onPaneClick={() => setInspected("")}
        onSelectionChange={({ nodes }) => setInspected(nodes.find((node) => node.type === "entity")?.id ?? "")}
        nodesDraggable={false} nodesConnectable={false} deleteKeyCode={null} minZoom={0.08} maxZoom={2} zoomOnScroll={false} forceColorMode="dark"
        fitView fitViewOptions={{ nodes: followChanges ? [{ id: architecture.purpose.id }] : undefined, padding: .24, maxZoom: .85 }}>
        <Background color="#26465f" gap={18} />
        <Controls showInteractive={false} />
        <FitArchitecture root={architecture.purpose.id} entities={entityIds} followChanges={followChanges} section={section} />
      </ReactFlow>
    </div>
    {selected ? <div className="architecture-inspector" role="status">
      <BuilderIcon name={selected.icon} /><div><strong>{selected.label}</strong><p>{selected.definition}</p>
        {selected.components.length > 0 && <p>Potential components · {selected.components.map(({ label }) => label).join(", ")}</p>}</div>
    </div> : null}
  </>
}
