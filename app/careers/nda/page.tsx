import type { Metadata } from "next"
import Link from "next/link"
import { NdaText } from "@/components/careers-application"
import { PageBanner } from "@/components/site-content"
import { ndaTitle } from "@/lib/hiring"

export const metadata: Metadata = { title: ndaTitle, robots: { index: false, follow: true } }

export default function ApplicantNdaPage() {
  return <><PageBanner title={ndaTitle} description="Review the terms used in the Alpha Systems application before you sign." label="Alpha Systems Careers" /><div className="shell page-body"><article className="prose"><NdaText /></article><Link href="/job-application" className="action outline">Open application</Link></div></>
}
