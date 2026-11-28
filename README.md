# Alpha Systems

Next.js company website for Alpha Systems (Alpha One), the applied AI, software, hardware engineering, and R&D division of Pritchard Company LLC.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3001. Run `npm.cmd run lint`, `npm.cmd run typecheck`, and `npm.cmd run build` before release. To prepare a static preview for Sites, set `ALPHA_STATIC_EXPORT=1` for the build. The preview uses the `out/` directory. Use a normal Next.js build for deployments that need server-side functionality.

## Brand and assets

- **Company name:** Alpha Systems. **Short name:** Alpha One. **Emblem:** a lowercase Greek alpha with a raised one in a circular ice-blue outline.
- The [scalable emblem](public/alpha-one.svg) is the source for the navigation mark, hero lockup, and favicon. Pair it with **ALPHA SYSTEMS** in uppercase for the full lockup. Use the emblem alone in compact surfaces.
- Dark obsidian anchors the design. Ice blue identifies actions, and cyan and teal highlight activity and selected states. Warm colors are used only in the corona artwork. Site tokens and reduced-motion styles live in [alpha.css](app/alpha.css).
- Use Lucide line icons for capabilities and workflows. Keep icon-only controls labelled, and use readable text to identify status and actions.
- The [Pritchard Company artwork](public/pritchard-company.png) is the supplied logo for the parent brand. The [hero image](public/corona.webp) was generated with the built-in image tool.

Hero image brief: physically inspired black-hole accretion corona, center far beyond the lower-right edge, sweeping radiating plasma in electric blue and icy white with blue-green haze and one faint amber glint, near-black space on the left for text, and no complete ring, text, logo, or UI.

## Forms and launch configuration

Copy [.env.example](.env.example) to `.env.local` for local overrides. Confirm the receiving addresses before using the site with prospects or applicants. Contact, applications, and consultations currently open drafts in the user's email app. Applications keep the résumé on the user's device for them to attach. An optional booking URL points to the actual booking provider.

The Builder uses the supplied nine-path discovery catalogue and generates plans locally. It supports device-local draft selections, editable conceptual workflows, and text and JSON exports. A contact QR contains the public contact URL only.

Before a public release, review portfolio ownership and availability, legal copy, and the founder résumé. Connect ImprovMX for inbound forwarding and verify domain authentication. Add a transactional delivery provider for receipts and form delivery. Set up MailerLite separately for consented marketing subscriptions. Client authentication, secure submissions, calendar booking, and AI assistance need their own service connections and end-to-end checks.

## Component references

The request path, blue corona, canvas and glass cards are original implementations informed by the supplied [Design Resources and Links](docs/design-resources-links.md). The shadcn base registry is installed, including the primitives documented for [AI Elements](https://ui.shadcn.com/docs/ai-elements). Those UI primitives do not enable model calls.
