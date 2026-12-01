# Alpha Systems — Forms, Email, Records & Client Portal Plan

**Date:** 2026-11-30 · **Owner:** Shaun Pritchard · **Status:** Phases 1–5 built & tested · Phase 6 (portal) partially built
**Stack:** Next.js 16 (App Router) · React 19 · shadcn/ui · Resend (email) · Google Apps Script (Sheet + Drive records) · Auth.js (Google sign-in) · Vercel

> Secrets and account details live in `.admin-local/` (git-ignored). This file has no keys.


## ✅ Implementation status (2026-11-30)

| Flow | Built | Tested (mocked) | Tested live |
|---|---|---|---|
| A · Contact form (7 inquiry types, phone (941) 529-6467) → `mail@` + confirmation | ✅ | ✅ | ✅ |
| B · Job application (code ALPHA1, SSN/DOB, 10 jobs/10 schools, on-résumé toggles, 5 docs, sign, scroll-to-sign NDA) → `careers@` + applicant copy | ✅ | ✅ | ✅ |
| C1 · Our NDA (dialog, scroll, sign) → client copy + `nda@` | ✅ | ✅ | ✅ |
| C2 · Their NDA (upload) → `nda@` + confirmation | ✅ | ✅ | ✅ |
| D · Builder blueprint PDF (with diagram) → client + `builder@` + Mailing List | ✅ | ✅ | ✅ |
| E · Sign-up: Google button + name/email → account (lead) + `builder@` alert | ✅ | ✅ | needs consent screen |
| E · Admin page / client portal UI | ⏳ next | | |
| F · Jitsi room link | env set (`NEXT_PUBLIC_MEETING_URL`) | | |

Code map: `lib/server/mail.ts` (Resend) · `lib/server/records.ts` (Apps Script) · `lib/server/email-layout.ts` (branded HTML) · `lib/server/session.ts` (sign-in) ·
`app/api/{contact,careers/submit,nda,builder,auth/*}` · `components/{inquiry-form,careers-application,nda-request,blueprint-capture}.tsx` · tests in `tests/` (`npm test`).

---

## 1. System at a glance

```
 Visitor form (shadcn UI)
        │  POST /api/...
        ▼
 Next.js route (Vercel, Node runtime)
   ├─ validate + build PDFs (pdf-lib)
   ├─► Google Apps Script web app ──► Google Sheet row  +  Drive folder (PDFs)
   ├─► Resend ──► notification to an @alphasystems.io alias ──► ImprovMX ──► Gmail
   └─► Resend ──► confirmation to the visitor (and their copy of documents)
```

Rules for every flow:
1. **Save first, then email.** If saving to Google fails, the email still goes out with everything attached (email is the backup record).
2. **The visitor sees a simple "Thank you — we'll be in contact shortly."** All work happens in the background with a loading state on the button.
3. **Every submission gets a reference number** (8 characters) shown on screen, in both emails, in the Sheet row and in the Drive folder name.
4. **Emails are formatted HTML** (heading, sections, labelled lists, readable line height) with a plain-text fallback. Built in code as React components — no Resend templates.

---

## 2. Inboxes (ImprovMX aliases)

| Alias | Receives | Notes |
|---|---|---|
| `mail@alphasystems.io` | Every contact-form submission (all inquiry types) | |
| `careers@alphasystems.io` | Job applications | Fallback: `shaunpritchard1@gmail.com` |
| `nda@alphasystems.io` | NDA requests + NDA-sent notices | |
| `builder@alphasystems.io` | Project Builder completions + new leads | |
| `shaun@`, `rylee@` | **Never used by the website** | Personal |

Sender (after the domain is verified in Resend): `Alpha Systems <notifications@alphasystems.io>`. Every notification sets **Reply-To = the visitor**, so hitting Reply answers them.

---

## 3. Flow A — Contact form (`/contact`)

**Form fields (shadcn):** Name ★ · Email ★ · Phone · Company · **Inquiry type** ★ · Subject ★ · Message ★ · hidden spam trap.

**Inquiry types** (replace the scattered mailto links on Contact, NDA, Edge Cases and Client Access pages):

| Type | Extra fields that appear |
|---|---|
| General question | — |
| Start a project | Budget range · Timeline · "Open the Project Builder" link |
| Consultation / briefing | Preferred days & times · Time zone |
| Engineering examples | Industry / use case |
| Client access help | Project name |
| Partnership | Organization website |
| Careers question | (link to `/careers`) |

Every field, including the type-specific ones, is sent — nothing is dropped.

| Email | To | Subject |
|---|---|---|
| Notification | `mail@` | `📬 New {Inquiry type} — {Subject} · {Name}` |
| Confirmation | Visitor | `We received your message — Alpha Systems (Ref {REF})` |

Saved: Sheet tab **Contacts**.

---

## 4. Flow B — Job application (`/careers` → `/job-application`)

Access: invite code **`ALPHA1`** (`CAREERS_ACCESS_CODE`, not case-sensitive), unlock lasts 2 hours.

### Steps (one page, stepper)

| # | Step | Contents |
|---|---|---|
| 1 | **Personal** | Full legal name ★ · Other names used · Email ★ · Phone ★ · Street ★ · City ★ · State ★ · ZIP ★ · Country ★ · **SSN ★ (masked, eye toggle to reveal)** · **Date of birth ★** · Legally authorized to work in the US? ★ · Will you require visa sponsorship? ★ · Are you 18 or older? ★ |
| 2 | **Position** | Role ★ · Employment type (full-time / part-time / contract / W-2 / 1099) ★ · Desired pay · Available start date ★ · Willing to relocate / travel |
| 3 | **Work history** | One entry shown + **[+ Add job]** up to **10**. Each: employer, title, city/state, start, end/current, supervisor, may we contact?, duties, reason for leaving. **[✓ On résumé]** toggle greys out and skips the section. |
| 4 | **Education** | One entry + **[+ Add education]** up to **10**. Each: school, city/state, degree/certificate, field, graduated? / year. **[✓ On résumé]** toggle. |
| 5 | **Skills & references** | Technical strengths · Project example · Professional references (name, relationship, phone, email — up to 3) |
| 6 | **Profiles** (all optional) | LinkedIn · X.com · Portfolio / website · GitHub |
| 7 | **Documents** | Résumé · CV · Cover letter · other supporting docs — **up to 5 files**, PDF preferred (DOCX allowed), **4 MB total** (Vercel request limit is 4.5 MB) |
| 8 | **Certify & sign** | Certification + at-will + EEO statements (below). Type full legal name → it appears as the signature; small text: *"Typing your name below acts as your legal electronic signature."* ☐ I understand and agree. Link to Terms & Privacy in small text. |
| 9 | **NDA** | Full applicant NDA in a scroll box. **"I agree" checkbox stays disabled until scrolled to the bottom.** Type name to sign. |
| 10 | **Submitted** | "Thank you — your application was received. We'll review it and contact you." + reference |

### Florida / legal content (draft — **needs attorney review before launch**)
- Alpha Systems / Pritchard Company LLC header (α1 logo top-left), footer "Pritchard Company LLC" on every page of the PDF.
- Equal Opportunity Employer statement (no discrimination on race, color, religion, sex, national origin, age, disability, pregnancy, marital status, genetic information, veteran status).
- **Florida at-will employment** statement — the application is not a contract.
- Certification that all information is true; false statements may lead to rejection or dismissal.
- **Background checks:** FCRA requires a *separate, standalone* disclosure and authorization — not buried in the application. Planned as its own signed form later.
- **E-Verify:** Florida law requires E-Verify for private employers with 25+ employees (verify applicability).
- SSN/DOB notice: why it's collected, how it's protected, link to Privacy.
- To research & confirm before launch: any additional Florida-required notices; record retention period.

### Data handling for SSN / DOB
| Place | SSN | DOB |
|---|---|---|
| Google Sheet + full application PDF in Drive | Full | Full |
| Email to `careers@` + attached PDF | `***-**-1234` | Full |
| Applicant confirmation email | Not included | Not included |

### Documents generated
| Document | Goes to |
|---|---|
| Application PDF — full (branded, all sections, signature block, reference) | Drive |
| Application PDF — redacted SSN | `careers@` email |
| Signed applicant NDA PDF (full NDA text, signature, timestamp, ref, Alpha Systems countersignature) | Drive · `careers@` · applicant |
| Uploaded files (up to 5) | Drive · `careers@` |

| Email | To | Subject |
|---|---|---|
| Notification | `careers@` | `🚨💼 NEW JOB APPLICATION — {Name} · {Role} (Ref {REF})` |
| Confirmation | Applicant | `Application received — Alpha Systems (Ref {REF})` + signed NDA attached |

Saved: Sheet tab **Applications** + Drive `Alpha Systems Records/Applications/{date} – {name} – {ref}/`.

### Applicant NDA (rewrite)
Plain-language confidentiality + IP terms: everything seen, discussed or built with Alpha Systems (code, designs, client info, plans, on our machines or in discussions) is confidential and company property; no copying, sharing or reuse; return/delete on request; 2-year term (trade secrets as long as protected); federal whistleblower immunity notice (18 U.S.C. § 1833(b)) stays. **Attorney review before launch.**

---

## 5. Flow C — Client NDA (from the Project Builder and `/nda`)

Button **"NDA & help"** opens a dialog:

> **Do you need an NDA before sharing details?**
> [ Use Alpha Systems' NDA ] [ Send us your NDA ]

### C1 — Use Alpha Systems' NDA
1. Second dialog shows Alpha Systems' NDA (the **pre-signed PDF Shaun provides**, rendered in a scroll box) with our signature visible.
2. Client enters: Full name ★ · Title · Company ★ · Email ★ · Phone. Types name to sign, ☐ agree (enabled after scrolling to bottom).
3. Server stamps their name, company, date and typed signature onto the signature block of our PDF (pdf-lib) → **fully executed NDA**.
4. Saved to Drive + Sheet tab **NDAs**.

| Email | To | Subject |
|---|---|---|
| Client copy | Client | `Your signed NDA with Alpha Systems (Ref {REF})` + executed PDF |
| Notice | `nda@` | `🔐 NDA SENT!! — {Company} · {Name}` + PDF + Drive link |

### C2 — Send us your NDA
1. Dialog form: Full name ★ · Title · Company ★ · Email ★ · Phone · Short note · **Upload their NDA** (PDF/DOCX, 4 MB) ★.
2. Saved to Drive + Sheet **NDAs** (status "Received — needs signature").
3. Message: "Thanks — we'll review and return it as soon as possible."

| Email | To | Subject |
|---|---|---|
| Request | `nda@` | `‼️🔐 NDA REQUEST — ACTION NEEDED — {Company}` + their file |
| Confirmation | Client | `We received your NDA — Alpha Systems (Ref {REF})` |

---

## 6. Flow D — Project Builder completion

1. Client finishes the Builder and accepts the design.
2. **"Get a copy of your roadmap"** form: Name ★ · Email ★ · Company · ☐ Add me to Alpha Systems updates · ☐ Create my client account (pre-client).
3. Server builds a **Blueprint PDF** (branded cover, purpose, selections, industry, timeline, investment, resources, constraints, notes, roadmap steps + a picture of the graphical roadmap captured in the browser).
4. Saved: Drive `Builder Leads/{date} – {name} – {ref}/` + Sheet **Builder Leads** (includes the full session JSON so we can reopen it with them).
5. If "updates" checked → added to the Resend mailing list (audience).

| Email | To | Subject |
|---|---|---|
| Client copy | Client | `Your Alpha Systems project roadmap (Ref {REF})` + PDF |
| Lead alert | `builder@` | `🧭🔥 NEW PROJECT BLUEPRINT — {Name} · {Company} — FOLLOW UP` + PDF + Drive link |

---

## 7. Flow E — Accounts: leads, clients, admin

| Role | How they get it | Can see |
|---|---|---|
| **Lead / pre-client** | Signs up at end of Builder (Google sign-in) | Their saved blueprints, NDA, "book a call" |
| **Client** | Shaun promotes the lead in the admin page | Client portal: their project(s) |
| **Admin** | Email in `ADMIN_EMAILS` | Admin page: leads, clients, applications, NDAs, projects |

- Sign-in: **Auth.js (NextAuth v5) + Google** using the OAuth client already created (redirect `/api/auth/callback/google`, local port 3001).
- User/role list: Sheet tab **Accounts** (read/written by the service account). Moves to a real database if the portal grows.
- Routes: `/login`, `/client` (portal), `/admin`.

### Client portal v1 (basic project management)
- Project overview: status, phase, next milestone, links (repo, staging URL, Jira board)
- Tasks list (title, owner, status, due) — stored in Sheet tab **Projects/Tasks**
- Files (Drive folder per client) · Messages/updates log
- **Meeting room** button (Flow F)
- Later: Jira and Teams/Slack integration, Gemini résumé/brief tools

---

## 8. Flow F — Video calls (Jitsi)

- **meet.jit.si** rooms cost nothing and are not "kept alive": a room exists while someone is in it, and the **same link works any time** (e.g. `https://meet.jit.si/AlphaSystems-Briefing-Room`). Use a long, unguessable name per client.
- Note: meet.jit.si asks the first person in a room to sign in (Google/GitHub) to start it.
- Embedding meet.jit.si inside our site is limited by Jitsi (short sessions); **v1 = a button that opens the room in a new tab.** Embedding later via Jitsi-as-a-Service free tier or self-hosting.

---

## 9. Records (Google Sheet + Drive via Apps Script)

| Sheet tab | One row per | Key columns |
|---|---|---|
| Contacts | contact submission | Received, Ref, type, name, email, phone, company, subject, message, extra fields |
| Applications | application | all fields + Drive folder link + files |
| NDAs | NDA (either path) | path (ours/theirs), name, company, email, status, Drive link |
| Builder Leads | Builder completion | name, email, company, purpose, opted-in, account requested, session JSON, Drive link |
| Accounts | user | email, name, role (lead/client/admin), created |
| Projects | client project | client, name, status, phase, links |

---

## 10. Testing

| Layer | Tool | What |
|---|---|---|
| Unit | Vitest | validation, SSN masking, email HTML builders, PDF builders produce valid PDFs |
| API | Vitest + mocked `fetch` | each route: success, bad input, Google down (email still sent), Resend down |
| Live smoke | `npm run test:email` script | sends one real email per flow to a test inbox |
| End-to-end | Playwright | fill each form in a real browser, submit, see thank-you |

---

## 11. Build order

| Phase | Deliverable |
|---|---|
| 1 | Email core: React email layouts, Resend sender, Google records client, env wiring |
| 2 | Contact form with inquiry types (Flow A) + tests |
| 3 | Job application rebuild (Flow B) + Florida content + NDA scroll-to-sign + PDFs + tests |
| 4 | Client NDA dialogs, both paths (Flow C) + tests |
| 5 | Builder capture → PDF → emails → mailing list (Flow D) + tests |
| 6 | Sign-in, roles, admin page, client portal v1, Jitsi button (Flows E, F) |

---

## 12. Needed from Shaun

| # | Item | Status |
|---|---|---|
| 1 | Resend: add & verify domain `alphasystems.io` | ⏳ |
| 2 | Apps Script: save, run `setup()`, deploy Web app → send URL + token | ⏳ |
| 3 | Alpha Systems' signed NDA PDF → `.admin-local/` | ⏳ |
| 4 | Signer name + title for the applicant NDA countersignature | ⏳ |
| 5 | Google OAuth consent screen configured (for sign-in) | ⏳ |
| 6 | Attorney review: application legal text, applicant NDA, client NDA | Before launch |
| 7 | ImprovMX aliases `careers@`, `nda@`, `builder@` | ✅ Done |

## 13. Decisions to confirm
1. Client NDA path C1: does the client also type-sign (mutual, fully executed)? **Plan assumes yes.**
2. Documents: allow DOCX uploads, or PDF only? **Plan allows both.**
