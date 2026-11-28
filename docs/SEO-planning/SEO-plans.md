# Alpha Systems — Full SEO Plan (Next.js)

**Site:** `alphasystems.io` · **Brand:** Alpha Systems (α1) · **Legal entity:** Pritchard Company LLC
**Stack:** Next.js 16.4.6 (App Router), React 19, Tailwind 4
**Written:** 2026-11-27

> Code patterns in this doc were checked against the Next.js docs shipped in this repo
> (`node_modules/next/dist/docs/`). Next 16 differs from older versions — re-check those docs
> before implementing anything here.

---

## 0. Open Questions — Answer These Before Launch

These are not in the repo docs. Local SEO cannot be finished without them.

| # | Question | Why it matters |
|---|----------|----------------|
| 1 | What **city, state, and ZIP** is the office in? (Street address stays private — see 6.0) | Google needs it privately for verification; city/state go in the schema and footer |
| 2 | ~~Office or service-area?~~ **Answered:** consulting agency, home office, clients sometimes visit but usually Alpha Systems goes to them. **Street address must not be published.** | Set up as a service-area business with the address hidden — see section 6.0 |
| 3 | Which cities or regions do you want to rank in? | Sets the service-area list and any location landing pages |
| 4 | Public business phone number and email? | NAP (Name, Address, Phone) must match on every listing |
| 5 | Business hours? | Google Business Profile + schema |
| 6 | Where is it hosted (Vercel or other)? | Affects analytics, redirects, and headers setup |
| 7 | Do you want AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended) allowed? | Decides `robots.ts` rules. Allowing them can get you cited in AI answers |

---

## 1. "It's a React site — can Google even read it?"

Yes, as long as we build it the Next.js App Router way:

- **Server Components are the default.** The HTML is rendered on the server, so crawlers get full text, links, and metadata without running JavaScript. This is the main reason Next.js is good for SEO and a plain client-side React app (Vite/CRA) is not.
- **Rules for us while building:**
  - Keep page content in **Server Components**. Only use `"use client"` for interactive pieces (menus, forms, animations).
  - Never load the main page text with `useEffect` + client fetch — crawlers may see an empty page.
  - Prerender (static) every marketing page. Static pages put metadata straight into `<head>` at build time.
  - Use `<Link>` from `next/link` for internal links — it renders a real `<a href>` crawlers can follow. Never use `onClick` + `router.push` for navigation links.
  - The `metadata` export / `generateMetadata` only work in **Server Components** (`layout.tsx` / `page.tsx`).

**Note on streaming metadata (Next 16):** for dynamic pages, Next streams metadata into the `<body>` after it resolves. Googlebot handles this. Bots that can't run JS (Facebook, Slack, Twitter, Bing) are detected automatically and get metadata in `<head>`. Prerendered pages are unaffected. Leave the default unless we see a problem (`htmlLimitedBots` in `next.config.ts` controls it).

---

## 2. Packages

Most SEO features are **built into Next.js** — do not install `next-seo` or `next-sitemap`; they are not needed in the App Router.

| Package | Purpose | Required? |
|---------|---------|-----------|
| *(built-in)* `next` Metadata API | Titles, descriptions, Open Graph, Twitter cards, canonical, robots, verification | — |
| *(built-in)* `next/og` `ImageResponse` | Generate social share images from JSX | — |
| *(built-in)* `next/image`, `next/font` | Image optimization, no-layout-shift fonts (Core Web Vitals) | — |
| `schema-dts` | TypeScript types for JSON-LD structured data (catches schema mistakes) | Recommended (dev dep) |
| `@vercel/analytics` + `@vercel/speed-insights` | Traffic + real-user Core Web Vitals | If hosting on Vercel |
| `@next/third-parties` | Loads Google Analytics 4 / Tag Manager without hurting performance | If using GA4 |
| `@next/mdx` (or a headless CMS) | Blog / case studies — the content engine for ranking | When the blog starts |
| `@next/bundle-analyzer` | Find oversized JS that slows the site | Optional |

```bash
npm i -D schema-dts
npm i @vercel/analytics @vercel/speed-insights   # if on Vercel
npm i @next/third-parties                         # if using GA4
```

---

## 3. Technical SEO — Files to Build in `app/`

### 3.1 Site config (single source of truth)

Create `lib/site.ts` so every file pulls the same name, URL, and NAP data:

```ts
export const site = {
  name: "Alpha Systems",
  legalName: "Pritchard Company LLC",
  url: "https://alphasystems.io",
  description:
    "Applied AI, software & hardware engineering, systems architecture, research, and Edge IoT.",
  phone: "TBD",        // answer Open Question #4
  email: "TBD",
  // PRIVACY: home office — never put the street address in this file, the site,
  // the schema, or any public listing. City + state only (see section 6.0).
  address: {           // answer Open Question #1
    addressLocality: "TBD", // city
    addressRegion: "TBD",   // state
    addressCountry: "US",
  },
  areaServed: ["TBD"], // answer Open Question #3
  sameAs: [            // every official social / directory profile
    // "https://www.linkedin.com/company/...",
    // "https://github.com/...",
  ],
}
```

### 3.2 Root metadata — `app/layout.tsx`

Currently the layout has **no metadata export**. Add:

```tsx
import type { Metadata } from "next"
import { site } from "@/lib/site"

export const metadata: Metadata = {
  metadataBase: new URL(site.url),          // makes all relative URLs absolute
  title: {
    default: "Alpha Systems — Applied AI, Software & Hardware Engineering",
    template: "%s | Alpha Systems",         // child pages: "Services | Alpha Systems"
  },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    url: "/",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  verification: {
    google: "PASTE_GOOGLE_SEARCH_CONSOLE_CODE",
    other: { "msvalidate.01": "PASTE_BING_CODE" },
  },
}
```

Also keep `<html lang="en">` (already set).

### 3.3 Per-page metadata

Every `page.tsx` exports its own unique title, description, and canonical:

```tsx
export const metadata: Metadata = {
  title: "AI Engineering Services",
  description: "…unique 140–160 character description with the main keyword…",
  alternates: { canonical: "/services/ai-engineering" },
}
```

For dynamic routes (blog posts, case studies) use `generateMetadata` and wrap the data fetch in React `cache()` so the page and metadata share one request.

**Rules:**
- Title: ~50–60 characters, main keyword near the front, unique per page.
- Description: ~140–160 characters, written to get the click, unique per page.
- Exactly **one `<h1>`** per page, matching the page's topic. Then `h2` → `h3` in order.
- Canonical on every page, pointing to itself (no query strings).

### 3.4 `app/robots.ts`

```ts
import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] },
      // AI crawlers — decide per Open Question #7
      // { userAgent: ["GPTBot", "ClaudeBot", "PerplexityBot"], allow: "/" },
    ],
    sitemap: "https://alphasystems.io/sitemap.xml",
  }
}
```

**Preview/staging deployments must not be indexed.** Return `disallow: "/"` when not on production (e.g. check `process.env.VERCEL_ENV !== "production"`) and/or send an `X-Robots-Tag: noindex` header on non-production hosts.

### 3.5 `app/sitemap.ts`

```ts
import type { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://alphasystems.io"
  const routes = ["", "/services", "/about", "/contact", "/work", "/blog"]
  return routes.map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }))
  // Later: append blog posts / case studies from the CMS with their real updated dates.
}
```

If the site grows past ~50,000 URLs use `generateSitemaps` (not needed for now).

### 3.6 Icons and social images (file conventions in `app/`)

| File | Result |
|------|--------|
| `app/favicon.ico` | Favicon (exists — replace with the α1 mark) |
| `app/icon.png` (512×512) | Modern favicon / Google search result icon |
| `app/apple-icon.png` (180×180) | iOS home screen |
| `app/opengraph-image.png` (1200×630) | Default share image for LinkedIn, Facebook, Slack, etc. |
| `app/twitter-image.png` (1200×630) | X/Twitter card |
| `app/manifest.ts` | Web app manifest (name, theme color, icons) |
| `app/blog/[slug]/opengraph-image.tsx` | Auto-generated share image per post via `ImageResponse` from `next/og` |

Note: `ImageResponse` supports flexbox only — no CSS grid.

### 3.7 Structured data (JSON-LD)

Render as a `<script type="application/ld+json">` in `layout.tsx` / `page.tsx`. **Escape `<`** to prevent XSS (this is from the Next.js docs):

```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
  }}
/>
```

Build a small `components/json-ld.tsx` that does this once, typed with `schema-dts`.

| Schema type | Where | Purpose |
|-------------|-------|---------|
| `Organization` | Root layout | Brand name, logo, `sameAs` social profiles, legal name — feeds Google's knowledge panel |
| `ProfessionalService` (a `LocalBusiness` subtype) | Home + Contact | City/state, service area, phone, hours, `areaServed` (no street address or geo — see 6.0) — **this is the local SEO schema** |
| `WebSite` | Root layout | Site name in search results |
| `Service` | Each service page | Describes each offering (AI engineering, Edge IoT, etc.) |
| `BreadcrumbList` | Every inner page | Breadcrumb trail in search results |
| `Article` / `BlogPosting` | Blog posts | Author, date, headline |
| `Person` | About / founder page | Founder authority (E-E-A-T) |
| `FAQPage` | FAQ sections | Helps AI answers; note Google only shows FAQ rich results for a few site types, so don't expect the visual snippet |

Validate every page with the **Google Rich Results Test** and **Schema.org Validator**.

### 3.8 `next.config.ts` items

- **One canonical host.** Pick `alphasystems.io` (no `www`) and 301-redirect `www` → apex (do it at the DNS/host level or with `redirects()`).
- **HTTPS only** (automatic on Vercel).
- **`trailingSlash`**: leave default (no trailing slash) and never mix.
- **`redirects()`**: any time a URL changes, add a 301 from the old one. Never leave dead links.
- **`images`**: configure `remotePatterns` for any external image hosts; prefer AVIF/WebP.
- **`poweredByHeader: false`** (small hygiene item).

### 3.9 Error pages

- `app/not-found.tsx` — custom 404 that returns a real 404 status, with links back to main pages.
- Make sure missing items call `notFound()` instead of rendering an empty 200 page ("soft 404s" hurt indexing).

---

## 4. Performance — Core Web Vitals (a Google ranking factor)

Targets (75th percentile of real users):

| Metric | Good |
|--------|------|
| LCP (Largest Contentful Paint) | < 2.5 s |
| INP (Interaction to Next Paint) | < 200 ms |
| CLS (Cumulative Layout Shift) | < 0.1 |

How we hit them:
- `next/image` for every image, with `width`/`height` set; `priority` on the hero image only.
- `next/font` for fonts (already used — Inter + Geist Mono). This prevents layout shift.
- Keep `"use client"` components small. Heavy animation (Motion, Three.js) should be lazy-loaded with `next/dynamic` and not block the hero.
- Load third-party scripts with `next/script` (`strategy="afterInteractive"` or `"lazyOnload"`), or `@next/third-parties` for Google tags.
- Prerender all marketing pages.
- Check with Lighthouse, PageSpeed Insights, and Vercel Speed Insights (real users).

---

## 5. On-Page Content & Keyword Plan

### 5.1 Site structure (each service gets its own page — one page per keyword theme)

```
/                          Home
/services                  Services hub
/services/ai-engineering
/services/multi-agent-systems
/services/software-engineering
/services/hardware-engineering
/services/edge-iot
/services/systems-integration
/work  (or /case-studies)  Proof — case studies with results
/about                     Company + founder (E-E-A-T)
/blog                      Articles
/contact                   NAP, map, form
/locations/[city]          Only if serving specific cities — must have unique content, not copy-paste
/privacy, /terms           Trust pages
```

Pillar names come from `docs/alpha-systems-basic.md` — finalize the list there.

### 5.2 Keyword research

1. List the services in plain buyer language ("AI consulting company", "custom AI agent development", "IoT firmware developer", "[city] software development company").
2. Check search volume and difficulty: Google Keyword Planner (free), Google Search Console (after launch), Ahrefs / Semrush (paid).
3. Assign **one main keyword per page**. Two pages should never target the same keyword.
4. Local modifiers: "[service] in [city]", "[service] near me" — these drive the map pack.

### 5.3 On-page checklist (every page)

- [ ] Main keyword in title, `h1`, first paragraph, URL, and meta description
- [ ] Short, readable URL (`/services/edge-iot`, not `/page?id=7`)
- [ ] Descriptive `alt` text on every meaningful image
- [ ] 3+ internal links to related pages, with descriptive link text (not "click here")
- [ ] Clear call to action (contact / book a call)
- [ ] Content written for people first: real detail, real examples, answers the buyer's questions

### 5.4 E-E-A-T (Experience, Expertise, Authority, Trust)

- Founder bio with real credentials and photo
- Case studies with named results (with client permission)
- Testimonials (and matching Google reviews)
- Clear contact info, privacy policy, terms, company legal name
- Author name + date on every blog post

---

## 6. Local SEO — Getting in the Map Pack ("the block for local businesses")

The local results box on Google comes mostly from **Google Business Profile**, not the website. Ranking there depends on relevance, distance, and prominence (reviews, links, mentions).

### 6.0 Home office — keeping the address private

Alpha Systems is a consulting agency run from a home office. Clients sometimes come in, but usually we go to them. The home street address **must never be published.**

**What we do:**
- **Google Business Profile:** set it up as a **service-area business** and **hide the address**. Google still needs the real address privately to verify the business, but it won't show it on Search or Maps. Instead, list the cities/regions served.
- **Website:** show **city + state only** (e.g. "Based in [City], [State] — serving [region]"). No street address, no embedded map pin of the house. Contact form + phone + email instead.
- **Schema:** `ProfessionalService` with `addressLocality` + `addressRegion` + `areaServed` only. No `streetAddress`, no `postalCode`, no `geo` coordinates (coordinates would point to the house).
- **Client meetings:** say "We come to you" or "Meetings at your office or by video" on the site. Don't invite the public to the home address in any listing.
- **Other directories:** most (Bing Places, Apple Business Connect, Yelp, Clutch) ask for an address but have a hide-address / service-area option. Use it every time. Where a directory won't hide it, skip that directory.

**Rules that matter:**
- Do **not** use a P.O. box or a virtual-office/mailbox address on Google Business Profile — Google's guidelines don't allow them and the profile can be suspended.
- If you later want a public address that's allowed, the real option is a **staffed** office or coworking space where you actually work and meet clients. Until then, stay a hidden-address service-area business.
- Google's rules for businesses that are both "clients visit us" and "we go to them" (hybrid) have changed over time. **Before creating the profile, read Google's current Business Profile guidelines on service-area businesses** and confirm the hidden-address setup is still the right choice. I haven't checked the current wording.
- Expect the map-pack ranking to be strongest near the (hidden) office location; ranking in cities further away comes more from location pages, reviews, and content than from the profile.

Private address still needs to be consistent in one place: use the exact same street address for Google, Bing, and Apple **verification** so the private records match — just keep it hidden everywhere.

### 6.1 Google Business Profile (most important)
1. Create/claim at `business.google.com`.
2. Business name exactly "Alpha Systems" (no keyword stuffing — Google suspends for that).
3. Primary category: pick the closest match (e.g. "Software company"); add secondary categories (e.g. "Computer consultant", "Website designer" if relevant).
4. **Service-area business, address hidden** (see 6.0). Enter the home address only for verification, then clear/hide it and add the cities and regions you serve.
5. Phone, website (`https://alphasystems.io`), hours, description, services list, logo, cover photo, real photos.
6. Complete verification (postcard, phone, or video).
7. Ongoing: post updates monthly, answer Q&A, **ask every client for a review and reply to every review**.

### 6.2 Other map / directory listings
| Listing | Why |
|---------|-----|
| **Bing Places for Business** | Bing + Microsoft maps; can import from Google |
| **Apple Business Connect** | Apple Maps / Siri |
| LinkedIn Company Page | Authority + `sameAs` |
| Clutch, GoodFirms, UpCity | B2B tech-agency directories — buyers search these |
| Yelp, BBB, local Chamber of Commerce | Citations + trust |
| Crunchbase, GitHub org | Tech credibility |

### 6.3 NAP consistency
For us NAP means **Name, City/State (service area), Phone** — the street address stays private. These must be **character-for-character identical** on the website footer, contact page, schema, Google, Bing, Apple, and every directory. Keep the master copy in `lib/site.ts` and copy from there.

### 6.4 On-site local signals
- Name, city/state, and phone in the footer of every page (no street address)
- Contact page with a contact form, phone, email, and the list of areas served — **no embedded map of the office** (it would reveal the home address). A map showing the service *region* is fine.
- `ProfessionalService` schema with `addressLocality`, `addressRegion`, `areaServed`, `openingHoursSpecification` — no `streetAddress`, `postalCode`, or `geo`
- Location pages only for real service areas, each with unique content

---

## 7. Indexing — Submitting to Every Search Engine

Do these **after** the site is live on the production domain.

| Engine / Tool | What to do | Covers |
|---------------|-----------|--------|
| **Google Search Console** (`search.google.com/search-console`) | Add a **Domain property** (verify by DNS TXT record), submit `sitemap.xml`, use URL Inspection → "Request indexing" on key pages, watch Coverage + Core Web Vitals reports | Google |
| **Bing Webmaster Tools** (`bing.com/webmasters`) | Import from Google Search Console (fastest), submit sitemap | Bing, Yahoo, and feeds DuckDuckGo, Ecosia, ChatGPT search results |
| **IndexNow** | Generate a key, host the key file in `public/`, ping the API when pages change | Instant notice to Bing, Yandex, Seznam, Naver |
| **Yandex Webmaster** | Optional — only if targeting Russia/E. Europe | Yandex |
| **Apple** | Allow `Applebot` in robots (default allows) | Siri / Spotlight |

Verification meta tags go in the root `metadata.verification` (section 3.2). DNS verification is better — it survives redesigns.

### 7.1 AI search / answer engines
- Server-rendered HTML + clean structured data is what AI crawlers read best — we already get this.
- Decide on AI crawler access in `robots.ts` (Open Question #7).
- Optional: `public/llms.txt` — a plain summary of the company and key pages for LLMs. This is a **proposed convention, not an official standard**; no major engine has confirmed using it. Cheap to add.
- Write clear question-and-answer content ("What does an Edge IoT engineer do?") — this is what gets quoted.

---

## 8. Analytics & Monitoring

- **Google Search Console** — queries, clicks, indexing errors (the most important SEO tool, free)
- **Google Analytics 4** via `@next/third-parties/google` — traffic + conversions (set "contact form submitted" as a conversion)
- **Vercel Analytics + Speed Insights** — if on Vercel
- **Bing Webmaster Tools** — Bing queries
- Monthly: check rankings for target keywords, Core Web Vitals, crawl errors, new backlinks
- If using cookies/analytics, add a privacy policy and consent banner as required where your visitors are

---

## 9. Off-Site SEO (Authority / Backlinks)

- Directory listings from section 6.2
- Guest articles / podcasts on AI and IoT topics
- Open-source repos on GitHub linking back to the site
- Partner and client sites linking to case studies
- Local: chamber of commerce, local tech meetups, sponsorships, local news
- Never buy links — Google penalizes it

---

## 10. Content Engine (what keeps rankings growing)

- Blog in MDX or a headless CMS, 2–4 solid posts per month
- Topics: buyer questions, how-tos, case studies, industry explainers (AI agents, RAG, Edge IoT, system integration)
- Each post: target keyword, `BlogPosting` schema, author, date, auto OG image, internal links to the matching service page
- Update older posts with new info and new `lastModified` dates

---

## 11. Launch Checklist

**Before launch**
- [ ] Open Questions (section 0) answered
- [ ] `lib/site.ts` filled in
- [ ] Root `metadata` with `metadataBase`, title template, OG, Twitter
- [ ] Unique title / description / canonical / `h1` on every page
- [ ] `robots.ts` (blocks staging, allows production)
- [ ] `sitemap.ts` lists every public page
- [ ] Icons, `opengraph-image`, `manifest.ts`
- [ ] JSON-LD: Organization, WebSite, ProfessionalService, Service, BreadcrumbList — all pass Rich Results Test
- [ ] Custom `not-found.tsx`; no soft 404s
- [ ] `www` → apex 301 redirect; HTTPS
- [ ] Lighthouse SEO = 100, Performance ≥ 90 on mobile
- [ ] All images have `alt`; all links are real `<a href>`
- [ ] Privacy policy + terms pages
- [ ] Share preview tested (LinkedIn Post Inspector, opengraph.xyz)

**Launch day**
- [ ] Verify + submit sitemap in Google Search Console
- [ ] Import into Bing Webmaster Tools
- [ ] Set up IndexNow
- [ ] Request indexing for home + service pages
- [ ] Analytics confirmed receiving data

**First 30 days**
- [ ] Google Business Profile created and verified
- [ ] Bing Places + Apple Business Connect
- [ ] LinkedIn, Clutch, GoodFirms, other directories — identical NAP
- [ ] First reviews requested from past clients
- [ ] First 2–4 blog posts / case studies published

**Ongoing (monthly)**
- [ ] Search Console: fix errors, look for new keyword opportunities
- [ ] Core Web Vitals check
- [ ] Google Business Profile post + review replies
- [ ] New content + update old content
- [ ] Backlink outreach

---

## 12. Reference Docs (in this repo)

- `node_modules/next/dist/docs/01-app/01-getting-started/14-metadata-and-og-images.md`
- `node_modules/next/dist/docs/01-app/02-guides/json-ld.md`
- `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-metadata.md`
- `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/` (robots, sitemap, icons, opengraph-image, manifest)
- `node_modules/next/dist/docs/01-app/02-guides/production-checklist.md`
