import Link from "next/link"
import { BrandMark } from "@/components/site-shell"
import { Reveal } from "@/components/reveal"

export function FieldParallax() {
  return <section className="field-parallax" aria-labelledby="field-title">
    <div className="field-image" aria-hidden="true" />
    <div className="field-shadow" aria-hidden="true" />
    <div className="shell field-content">
      <Reveal>
        <div className="field-lockup"><BrandMark size={53} /> <span>Alpha Systems · Edge R&amp;D</span></div>
        <h2 id="field-title">Intelligence in the field.</h2>
        <p>We prototype systems that can see, reason, and respond closer to where the work happens. Explore on-device vision and connected hardware.</p>
        <Link href="/services#edge" className="action outline">Explore edge engineering</Link>
      </Reveal>
    </div>
  </section>
}
