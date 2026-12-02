import type { Metadata } from "next"
import { Suspense } from "react"
import { ProjectBuilderEntry } from "@/components/project-builder"
import "./builder.css"

export const metadata: Metadata = {
  title: { absolute: "Alpha Systems | α1 Project Builder" },
  description: "Turn your idea into a preliminary solution blueprint with Alpha Systems.",
  alternates: { canonical: "/project-builder" },
}

export default function BuilderPage() {
  return <Suspense fallback={<div className="shell page-body"><h1>α1 Project Builder</h1><p>Loading the workspace…</p></div>}><ProjectBuilderEntry /></Suspense>
}
