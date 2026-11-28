import Link from "next/link"
import Image from "next/image"
import { BrandMark } from "@/components/site-shell"
import { Reveal } from "@/components/reveal"

export function FieldParallax() {
  return <section className="field-parallax" aria-labelledby="field-title">
    <div className="field-image" aria-hidden="true"><Image src="/edge-terrain.webp" alt="" fill sizes="100vw" unoptimized /></div>
    <div className="field-rover" aria-hidden="true"><Image src="/edge-rover.webp" alt="" fill sizes="(max-width: 640px) 100vw, 60vw" unoptimized /></div>
    <div className="field-shadow" aria-hidden="true" />
    <div className="shell home-shell field-content">
      <Reveal>
        <div className="field-lockup"><BrandMark size={53} /> <span>Alpha Systems · Edge R&amp;D</span></div>
        <h2 id="field-title">Intelligence in the Field.</h2>
        <p>We prototype systems that can see, reason, and respond closer to where the work happens. Explore on-device vision and connected hardware.</p>
        <Link href="/services#edge" className="action outline">Explore Edge Engineering</Link>
      </Reveal>
    </div>
  </section>
}
