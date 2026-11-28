import Link from "next/link"
import type { ReactNode } from "react"
import { Reveal } from "@/components/reveal"

export function PageBanner({ label, title, description }: { label?: string; title: string; description: string }) {
  return <section className="page-banner"><div className="shell"><Reveal>{label && <p className="eyebrow">{label}</p>}<h1>{title}</h1><p>{description}</p></Reveal></div></section>
}

export function TextCards({ items, trio }: { items: ReadonlyArray<readonly [string, string]>; trio?: boolean }) {
  return <div className={trio ? "card-grid trio" : "card-grid"}>{items.map(([title, text]) => <Reveal className="glass content-card" key={title}><h3>{title}</h3><p>{text}</p></Reveal>)}</div>
}

export function PageCTA({ title, children, href, label }: { title: string; children: ReactNode; href: string; label: string }) {
  return <Reveal className="glass cta-panel"><h2>{title}</h2><p>{children}</p>{href.startsWith("/") ? <Link className="action primary" href={href}>{label}</Link> : <a className="action primary" href={href}>{label}</a>}</Reveal>
}
