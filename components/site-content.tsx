import Link from "next/link"
import type { ReactNode } from "react"
import { Reveal } from "@/components/reveal"
import { LightRays } from "@/components/ui/light-rays"

export function SpaceBackdrop() {
  return <>
      <LightRays className="page-banner-rays" />
      <svg className="page-banner-tracks" viewBox="0 0 980 320" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        <path className="banner-axis" d="M0 195H980M670 0V320M372 0V320" />
        <path className="banner-trajectory" d="M0 288C190 293 292 145 442 159S625 234 710 176 833 58 980 62" />
        <path className="banner-trajectory" d="M140 320 310 270H470L547 222H725L836 128H980" />
        <path className="banner-signal" pathLength="100" d="M0 288C190 293 292 145 442 159S625 234 710 176 833 58 980 62" />
        <g className="banner-points"><circle cx="442" cy="159" r="3" /><circle cx="710" cy="176" r="4" /><circle cx="836" cy="128" r="3" /><circle cx="710" cy="176" r="14" /></g>
        <g className="banner-notation"><path d="M719 166l29-28h34M451 155l21-19h31" /><text x="790" y="142">α / X1</text><text x="509" y="141">β</text></g>
      </svg>
  </>
}

export function PageBanner({ label, title, description, heritage = false }: { label?: string; title: string; description: string; heritage?: boolean }) {
  return <section className={heritage ? "page-banner heritage-banner" : "page-banner page-banner-orbit"}>
    {!heritage && <SpaceBackdrop />}
    <div className="shell"><Reveal>{label && <p className="eyebrow">{label}</p>}<h1>{title}</h1><p>{description}</p></Reveal></div>
  </section>
}

export function TextCards({ items, trio }: { items: ReadonlyArray<readonly [string, string]>; trio?: boolean }) {
  return <div className={trio ? "card-grid trio" : "card-grid"}>{items.map(([title, text]) => <Reveal className="glass content-card" key={title}><h3>{title}</h3><p>{text}</p></Reveal>)}</div>
}

export function PageCTA({ title, children, href, label }: { title: string; children: ReactNode; href: string; label: string }) {
  return <Reveal className="glass cta-panel"><h2>{title}</h2><p>{children}</p>{href.startsWith("/") ? <Link className="action primary" href={href}>{label}</Link> : <a className="action primary" href={href}>{label}</a>}</Reveal>
}
