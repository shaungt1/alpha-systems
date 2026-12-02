# Alpha Systems

Next.js company website for Alpha Systems (Alpha One), the applied AI, software, hardware engineering, and R&D division of Pritchard Company LLC.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:4311/project-builder for the local builder. Production uses `npm run build` and `npm start` (or the host's Next.js integration). The development port does not set the production listener or URL.

For local Google sign-in, register `http://localhost:4311/api/auth/callback/google` with the development OAuth client. If `AUTH_URL` is set in your local environment, point it to the same local origin as the registered callback.

Run `npm.cmd run lint`, `npm.cmd run typecheck`, and `npm.cmd run build` before release. Contact and careers require a Next.js Node server. The legacy static Sites preview uses the previous build.

## Brand and assets

- **Company name:** Alpha Systems. **Short name:** Alpha One. **Emblem:** a lowercase Greek alpha with a raised one in a circular ice-blue outline.
- The [scalable emblem](public/alpha-one.svg) is the source for the navigation mark, hero lockup, and favicon. Pair it with **ALPHA SYSTEMS** in uppercase for the full lockup. Use the emblem alone in compact surfaces.
- Dark obsidian anchors the design. Ice blue identifies actions, and cyan and teal highlight activity and selected states. Warm colors are used only in the corona artwork. Site tokens and reduced-motion styles live in [alpha.css](app/alpha.css).
- Use Lucide line icons for capabilities and workflows. Keep icon-only controls labelled, and use readable text to identify status and actions.
- The [Pritchard Company artwork](public/pritchard-company.png) is the supplied logo for the parent brand. The [corona artwork](public/corona.webp) is the visual reference for the procedural homepage hero. It also serves as the loading fallback and link preview.

Hero image brief: physically inspired black-hole accretion corona, center far beyond the lower-right edge, sweeping radiating plasma in electric blue and icy white with blue-green haze and one faint amber glint, near-black space on the left for text, and no complete ring, text, logo, or UI.

The [edge R&D rover scene](public/edge-field.webp) was created with the built-in image tool. Its generation prompt:

> Use case: stylized-concept. One wide cinematic editorial background plate for Alpha Systems, an applied AI and embedded systems company. Photorealistic near-future lunar field lab on a dark basalt plain with a rugged autonomous survey rover on the RIGHT THIRD in the foreground, recognizable stereo camera mast, carefully machined instrument hardware, small cyan instrument lights, light lunar dust; the left half is an open and very dark landscape tapering into starless near-black sky for readable web copy and a real logo added separately. A distant cyan-lit lunar ridge and tiny cold light on the horizon create distinct foreground and background depth for parallax. Dark obsidian, navy, and restrained electric blue-cyan. Subtle teal, no neon overload, no humans, no labels, no text, no branded graphics. Photographic texture, rich blacks, wide horizontal 16:9 crop, rover large enough to remain recognizable on mobile.

## Forms and launch configuration

Copy [.env.example](.env.example) to `.env.local` for local overrides. Follow [Sean's email setup checklist](docs/plans/2026-11-28-sean-email-to-do.md) to configure delivery, access, and the NDA approval gate. Contact offers an email draft when the provider is unavailable. Careers requires the access code and mails the employer packet and the applicant's signed NDA copy when delivery is enabled.

The Builder uses the supplied nine-path discovery catalogue and generates plans locally. It supports device-local draft selections, editable conceptual workflows, and text and JSON exports. A contact QR contains the public contact URL only.

Before a public release, review portfolio ownership and availability, legal copy, and the founder résumé. Connect ImprovMX for inbound forwarding and verify domain authentication. Add a transactional delivery provider for receipts and form delivery. Set up MailerLite separately for consented marketing subscriptions. Client authentication, secure submissions, calendar booking, and AI assistance need their own service connections and end-to-end checks.

## Component references

The request path, animated corona, parallax, canvas and glass cards are original implementations informed by the supplied [Design Resources and Links](docs/design-resources-links.md). The Three.js shader generates the cropped stellar edge, the rising plasma, and the surrounding light. The [Black Hole Hero](https://21st.dev/@yura/components/blackhole-hero-section) reference shows GPU rendering, [Energy Beam](https://21st.dev/@sensewood8/components/energy-beam) shows layered light, and [Osmo Parallax Scrolling](https://21st.dev/@osmosupply/components/parallax-scrolling) shows scroll-driven separation of visual layers. The shadcn base registry is installed, including the primitives documented for [AI Elements](https://ui.shadcn.com/docs/ai-elements).
