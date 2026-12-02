import { Box, FileDown, History, Lightbulb, Network, PlusSquare, ShieldCheck } from "lucide-react"
import { NdaRequest } from "./nda-request"

const modules = [
  { title: "Define your idea", lane: "Input", description: "Start with one goal and explore relevant capabilities.", Icon: Lightbulb },
  { title: "Explore a solution", lane: "Assembly", description: "See how the pieces could fit together and refine the workflow.", Icon: Network },
  { title: "Take your plan", lane: "Output", description: "Get a copy of your blueprint to bring into an engineering conversation.", Icon: FileDown },
]

function AssemblyPreview() {
  return <div className="builder-deck-preview">
    <p>Project assembly / preview</p>
    <ol>
      {[
        { label: "Objective", Icon: Lightbulb },
        { label: "Components", Icon: Box },
        { label: "Assembly", Icon: Network },
        { label: "Plan", Icon: FileDown },
      ].map(({ label, Icon }) => <li key={label}>
        <span><Icon size={20} aria-hidden="true" /></span>{label}
      </li>)}
    </ol>
  </div>
}

export function BuilderWelcome({ start, resume, clear, status }: { start: () => void; resume: () => void; clear: () => void; status: string }) {
  return <>
    <ol className="builder-process" aria-label="How the Project Builder works">
      {modules.map(({ title, lane, description, Icon }, index) => <li className="builder-process-node" key={lane}>
        <div className="builder-node-meta" aria-hidden="true"><b>{String(index + 1).padStart(2, "0")}</b><span>{lane}</span></div>
        <h2><span className="purpose-icon"><Icon size={20} aria-hidden="true" /></span>{title}</h2>
        <p>{description}</p>
        {index > 0 && <span className="builder-port builder-port-in" aria-hidden="true" />}
        {index < modules.length - 1 && <>
          <span className="builder-port builder-port-out" aria-hidden="true" />
          <span className="builder-trace" data-trace={index + 1} aria-hidden="true" />
        </>}
      </li>)}
    </ol>
    <section className="builder-deck" aria-labelledby="builder-deck-title">
      <div className="builder-deck-actions">
        <h2 id="builder-deck-title">Build your project</h2>
        <button className="action primary" type="button" onClick={start}><PlusSquare size={18} aria-hidden="true" /> Start building my project</button>
        <button className="action outline" type="button" onClick={resume}><History size={18} aria-hidden="true" /> Resume saved draft</button>
        <button className="quiet-button" type="button" onClick={clear}>Clear saved draft</button>
        {status && <p className="builder-deck-status" role="status">{status}</p>}
      </div>
      <AssemblyPreview />
    </section>
    <section className="glass privacy-note builder-privacy">
      <ShieldCheck size={22} aria-hidden="true" />
      <div>
        <h2>You control what you share.</h2>
        <p>Keep confidential material, credentials, and sensitive personal data out of the builder.</p>
      </div>
      <NdaRequest source="Project Builder" className="text-link">Request an NDA</NdaRequest>
    </section>
  </>
}
