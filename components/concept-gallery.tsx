import {
  ArrowUpRight, AudioLines, Clapperboard, ClipboardList, Database, Languages,
  Mic, RadioTower, ScanLine, Workflow,
} from "lucide-react"
import { Reveal } from "@/components/reveal"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { concepts, type Concept } from "@/lib/concepts"

const icons = {
  knowledge: Database, voice: Mic, review: ClipboardList, learning: AudioLines, media: Clapperboard,
  extraction: ScanLine, discovery: Languages, edge: RadioTower, intake: Workflow,
}

function ConceptCard({ concept }: { concept: Concept }) {
  const Icon = icons[concept.id]
  const rows = [
    ["Business goal", concept.goal],
    ["Traction & validation", concept.validation],
    ["Application", concept.application],
    ["Core technologies", concept.technology],
    ["AI approach", concept.ai],
  ] as const

  return <Reveal className="glass content-card spectral-card concept-card">
    <div className="concept-card-top">
      <span className="topic-tag">{concept.category}</span>
      <span className="concept-card-icon" aria-hidden="true"><Icon size={19} /></span>
    </div>
    <h2>{concept.title}</h2>
    <p>{concept.summary}</p>
    <Dialog>
      <DialogTrigger className="text-link concept-trigger" aria-label={`View concept: ${concept.title}`}>
        View concept <ArrowUpRight size={15} aria-hidden="true" />
      </DialogTrigger>
      <DialogContent className="concept-dialog">
        <header><DialogTitle>{concept.title}</DialogTitle><DialogDescription>{concept.summary}</DialogDescription></header>
        <dl className="concept-details">
          {rows.map(([label, copy]) => <div key={label}><dt>{label}</dt><dd>{copy}</dd></div>)}
        </dl>
      </DialogContent>
    </Dialog>
  </Reveal>
}

export function ConceptGallery() {
  return <div className="card-grid trio">{concepts.map((concept) => <ConceptCard key={concept.id} concept={concept} />)}</div>
}
