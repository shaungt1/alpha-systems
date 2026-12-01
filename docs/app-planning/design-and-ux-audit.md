# Design and user experience audit

| Surface | Gap | Design decision |
| --- | --- | --- |
| Home hero | Long copy cadence and a muted accent | Five seconds per phrase. Short blur transition. Electric-blue Aurora on the final word. |
| Home headings and category band | Animation attention needed a single focal point | Rotate one word as selected headings enter view. Scramble one category at a time every eight seconds. Respect reduced motion. |
| Engineering and disciplines | Dark surfaces flatten the card boundaries | Add a faint left-origin reflection, staggered fade-up, and a blue pointer-following border and spotlight. |
| Interior pages | Headers needed enough schematic detail to read as deep-space navigation | Pair the existing light rays with a horizontal, fictional survey-probe diagram, construction lines, and an orbital route. Pulse the solid and dotted waypoint rings on entry and keep the diagram readable without motion. Keep the Pritchard Company page monochrome, with serif type and letterpress-inspired spacing. |
| Services and capabilities | Audience needs and technical practices were mixed | Split Services by audience and offer nine searchable capability cards with outcomes, an explorable diagram, and preserved service anchors. |
| Solutions and concepts | Existing cards mixed operating patterns with named projects | Use Solutions for ways to deploy and Concepts for representative applications. Give each concept a consistent detail dialog with the business goal, validation measures, application, core technologies, and AI approach. |
| Case studies | Project history belonged outside the company mission | Preserve safe legacy redirects and offer relevant examples by request. Avoid invented client names, case outcomes, and timelines. |
| Contact | Secondary paths appeared below the form on desktop | Place icon cards beside the form on wide screens. Put the form first on mobile. Add useful routing context, server validation, and an email draft fallback. |
| Mission and team | Leadership route was a résumé | Expand the company mission and history. Link to the team and parent company. Use initials where a verified image is unavailable. |
| Industries | No path organized by buyer context | Add industry examples and federal procurement vocabulary alongside the relevant capability links. |
| Navigation and SEO | New pages needed discovery, anchors, and metadata | Keep direct links in navigation or footer, add canonical metadata and sitemap entries, and preserve existing project and résumé entry points through redirects. |

## Differentiation

- Show one technical decision from end to end, from model evaluation or silicon selection through user experience, telemetry, and handoff.
- Explain where retrieval, rules, and fine-tuning fit, and give each an evaluation baseline.
- Lead with proof artifacts such as a design audit, benchmark, control map, or working pilot. Use published evidence when available.
- Make the route from a business problem to an engineering conversation consistent across the site.

## Release inputs

The team uses the newest named professional headshot found in Shaun’s Drive, dated February 2022. Verify official social profile destinations before introducing them to the public site. Keep optional form fields useful for triage and leave marketing subscription separate.

- To update the portrait, place the replacement under `public/` and set `NEXT_PUBLIC_SHAUN_HEADSHOT_PATH` to its site path. Other team entries use initials.
- Set the official HTTPS destinations in the `NEXT_PUBLIC_SOCIAL_*` variables from `.env.example`. The footer renders the corresponding X, Facebook, Instagram, LinkedIn, GitHub, and YouTube icons for configured links.
- Verify production contact delivery with the private transactional mail settings. The site offers an email draft when delivery is unavailable.

## Route-by-route review

| Routes | UX check |
| --- | --- |
| Home | Check hero width, pause and five-second cadence, eight-second single-label scramble, heading rotation, the mission map, and card focus states. |
| Services, Capabilities, Solutions, Research | Check audience links, capability anchors, filters, engineering step controls, reading order, and CTA destinations. |
| Concepts, Case Studies, Industries | Check responsive cards, concept descriptions, example-request routes, and public-sector wording. |
| About, Team, Pritchard Company | Check Web Reactor history, team path, mobile profiles, and the monochrome parent-company design. |
| Contact, NDA, Client Project Access | Check the contact form, the two supporting cards, mail fallback, and confidentiality and access links. |
| Project Builder, Careers, Job Application, Applicant NDA | Keep navigation to the existing workflows and their privacy notices. Use the shared styling around the workspace and page headers. |
| Privacy, Terms, Accessibility | Keep policy copy readable and reachable from the footer. |

The visual references are [Magic UI Aurora Text](https://magicui.design/docs/components/aurora-text), [Word Rotate](https://magicui.design/docs/components/word-rotate), [Light Rays](https://magicui.design/docs/components/light-rays), and [Aceternity Team with Scales](https://ui.aceternity.com/blocks/team-sections/team-section-with-scales).
