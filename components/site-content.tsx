import Link from "next/link"
import type { ReactNode } from "react"
import { Reveal } from "@/components/reveal"
import { LightRays } from "@/components/ui/light-rays"
import { SpaceNavigation } from "@/components/space-navigation"
import { BannerSchematic, type BannerVariant } from "@/components/banner-schematics"

export function SpaceBackdrop({ variant }: { variant?: BannerVariant }) {
  return <>
    <LightRays className="page-banner-rays" />
    {variant ? <BannerSchematic variant={variant} /> : <SpaceNavigation />}
  </>
}

export function PageBanner({ label, title, description, heritage = false, variant }: { label?: string; title: string; description: string; heritage?: boolean; variant?: BannerVariant }) {
  return <section className={heritage ? "page-banner heritage-banner" : "page-banner page-banner-orbit"}>
    {!heritage && <SpaceBackdrop variant={variant} />}
    <div className="shell"><Reveal>{label && <p className="eyebrow">{label}</p>}<h1>{title}</h1><p>{description}</p></Reveal></div>
  </section>
}

export function TextCards({ items, trio }: { items: ReadonlyArray<readonly [string, string]>; trio?: boolean }) {
  return <div className={trio ? "card-grid trio" : "card-grid"}>{items.map(([title, text]) => <Reveal className="glass content-card" key={title}><h3>{title}</h3><p>{text}</p></Reveal>)}</div>
}

export function PageCTA({ title, children, href, label }: { title: string; children: ReactNode; href: string; label: string }) {
  return <Reveal className="glass cta-panel"><h2>{title}</h2><p>{children}</p>{href.startsWith("/") ? <Link className="action primary" href={href}>{label}</Link> : <a className="action primary" href={href}>{label}</a>}</Reveal>
}
