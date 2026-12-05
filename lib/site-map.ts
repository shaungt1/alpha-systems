import { pages } from "@/lib/page-content"
import { footerGroups, utilityLinks } from "@/lib/site"

export type SiteMapLink = {
  label: string
  href: string
  description?: string
  noindex?: boolean
  children?: SiteMapLink[]
}

export type SiteMapSection = {
  title: string
  links: SiteMapLink[]
}

// Pages that exist but are intentionally kept out of search results (gated or
// applicant-only flows). Mirrors the exclusions in app/sitemap.ts, plus the one
// applicant-only route that isn't part of the `pages` catalog below.
const NOINDEX_PATHS = new Set(["/client-access", "/job-application", "/careers/nda"])

// Routes that don't come from the `pages` catalog in lib/page-content.ts (they
// have their own app/.../page.tsx with its own metadata), so they need a
// one-line description here instead of being looked up automatically.
const EXTRA_DESCRIPTIONS: Record<string, string> = {
  "/": "Alpha Systems overview, capabilities, and featured engineering work.",
  "/project-builder": "Turn your idea into a preliminary solution blueprint.",
}

function describe(href: string) {
  if (href in EXTRA_DESCRIPTIONS) return EXTRA_DESCRIPTIONS[href]
  const slug = href.replace(/^\//, "") as keyof typeof pages
  return pages[slug]?.[1]
}

function toLink([label, href]: readonly [string, string]): SiteMapLink {
  return { label, href, description: describe(href), noindex: NOINDEX_PATHS.has(href) }
}

/**
 * Builds the human-readable site map rendered on /sitemap directly from the
 * same navigation, footer, and page-catalog data that already drives the
 * header, footer, and /sitemap.xml (see app/sitemap.ts). Add a link to
 * `footerGroups`/`utilityLinks` in lib/site.ts, or a new entry to `pages` in
 * lib/page-content.ts, and it shows up here automatically — nothing in this
 * file needs to change for a new page to appear.
 */
export function buildSiteMap(): SiteMapSection[] {
  const seen = new Set<string>(["/"])
  const sections: SiteMapSection[] = [
    { title: "Start here", links: [{ label: "Home", href: "/", description: describe("/") }] },
  ]

  for (const [title, links] of footerGroups) {
    sections.push({ title, links: links.map(toLink) })
    for (const [, href] of links) seen.add(href)
  }

  sections.push({ title: "Legal & policies", links: utilityLinks.map(toLink) })
  for (const [, href] of utilityLinks) seen.add(href)

  // Surface any `pages` catalog entry not yet linked above, so a brand-new
  // entry in lib/page-content.ts always appears, even before anyone wires it
  // into a navigation group.
  const orphanSlugs = Object.keys(pages).filter((slug) => !seen.has(`/${slug}`))
  if (orphanSlugs.length) sections.push({
    title: "More pages",
    links: orphanSlugs.map((slug) => {
      const [label, description] = pages[slug as keyof typeof pages]
      return { label, href: `/${slug}`, description, noindex: NOINDEX_PATHS.has(`/${slug}`) }
    }),
  })

  // /careers/nda is a real, linkable page (shown to applicants mid-flow) but
  // isn't part of lib/site.ts or lib/page-content.ts, so it's attached here by hand.
  const careers = sections.flatMap((section) => section.links).find((link) => link.href === "/careers")
  if (careers) careers.children = [{
    label: "Applicant NDA", href: "/careers/nda", noindex: true,
    description: "Confidentiality terms shown to applicants during the hiring process.",
  }]

  return sections
}
