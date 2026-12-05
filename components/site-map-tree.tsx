import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { ArrowUpRight, Building2, Cable, Compass, FileLock2, Home, ShieldCheck, Wrench } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace"
import type { SiteMapLink, SiteMapSection } from "@/lib/site-map"

const sectionIcons: Record<string, LucideIcon> = {
  "Start here": Home,
  Engineering: Wrench,
  Company: Building2,
  Connect: Cable,
  "Legal & policies": ShieldCheck,
}

function SiteMapLeaf({ link }: { link: SiteMapLink }) {
  return (
    <Link href={link.href} className="sitemap-leaf">
      <TraceLine>
        <TraceIcon><ArrowUpRight /></TraceIcon>
        <TraceTitle>{link.label}</TraceTitle>
        <TraceDescription className="sitemap-leaf-path">{link.href}</TraceDescription>
        {link.noindex && <Badge variant="outline" className="sitemap-noindex-badge">No-index</Badge>}
      </TraceLine>
      {link.description && <p className="sitemap-leaf-description">{link.description}</p>}
    </Link>
  )
}

function SiteMapNode({ link }: { link: SiteMapLink }) {
  if (!link.children?.length) return <SiteMapLeaf link={link} />
  return (
    <TraceCollapsible defaultOpen>
      <TraceCollapsibleTrigger>
        <TraceIcon><FileLock2 /></TraceIcon>
        <TraceTitle>{link.label}</TraceTitle>
        <TraceDescription>{link.children.length} linked page{link.children.length === 1 ? "" : "s"}</TraceDescription>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <SiteMapLeaf link={link} />
        <Trace>{link.children.map((child) => <SiteMapNode key={child.href} link={child} />)}</Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

export function SiteMapTree({ sections }: { sections: SiteMapSection[] }) {
  return (
    <div className="sitemap-trace">
      <Trace>
        {sections.map((section) => {
          const Icon = sectionIcons[section.title] ?? Compass
          return (
            <TraceCollapsible key={section.title} defaultOpen>
              <TraceCollapsibleTrigger className="sitemap-section-trigger">
                <TraceIcon><Icon /></TraceIcon>
                <TraceTitle className="sitemap-section-title">{section.title}</TraceTitle>
                <TraceDescription>{section.links.length} page{section.links.length === 1 ? "" : "s"}</TraceDescription>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <Trace>{section.links.map((link) => <SiteMapNode key={link.href} link={link} />)}</Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          )
        })}
      </Trace>
    </div>
  )
}
