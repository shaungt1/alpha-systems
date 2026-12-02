"use client"

import { useEffect, useMemo, type Dispatch, type SetStateAction } from "react"
import { Background, Controls, ReactFlow, useReactFlow, type Edge, type Node } from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import type { BlueprintStep } from "@/lib/project-builder"

function FitOnChange({ count }: { count: number }) {
  const { fitView } = useReactFlow()
  useEffect(() => {
    const frame = requestAnimationFrame(() => { void fitView({ padding: 0.2, maxZoom: 1 }) })
    return () => cancelAnimationFrame(frame)
  }, [count, fitView])
  return null
}

export function BlueprintCanvas({ steps, setSteps, locked, paused }: { steps: BlueprintStep[]; setSteps: Dispatch<SetStateAction<BlueprintStep[]>>; locked: boolean; paused: boolean }) {
  const nodes = useMemo<Node[]>(() => steps.map((step) => ({ id: step.id, position: { x: step.x, y: step.y }, data: { label: step.label }, className: "blueprint-node" })), [steps])
  const edges = useMemo<Edge[]>(() => steps.slice(1).map((step, index) => ({ id: `${steps[index].id}-${step.id}`, source: steps[index].id, target: step.id, animated: !paused && !locked, type: "smoothstep" })), [steps, locked, paused])

  return (
    <div className="canvas" aria-label="Interactive solution blueprint">
      <ReactFlow nodes={nodes} edges={edges} nodesDraggable={!locked} nodesConnectable={false} deleteKeyCode={null} fitView fitViewOptions={{ padding: 0.2, maxZoom: 1 }} minZoom={0.15} forceColorMode="dark" zoomOnScroll={false} proOptions={{ hideAttribution: true }}
        onNodesChange={(changes) => {
          if (locked) return
          const positions = new Map(changes.getByType("position").map(({ id, position }) => [id, position]))
          if (!positions.size) return
          setSteps((previous) => previous.map((step) => {
            const position = positions.get(step.id)
            return position ? { ...step, x: position.x, y: position.y } : step
          }))
        }}>
        <Controls showInteractive={false} />
        <Background color="#26465f" gap={20} />
        <FitOnChange count={steps.length} />
      </ReactFlow>
    </div>
  )
}
