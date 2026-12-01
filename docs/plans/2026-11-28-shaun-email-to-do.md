# For Shaun — Email setup to-do

> **Superseded by [2026-11-30-forms-email-system.md](2026-11-30-forms-email-system.md).**

November 28, 2026

## What I need from you

- [ ] Confirm the domain and where you manage DNS for `alphasystems.io`.
- [ ] Confirm the primary careers destination `shaun@alphasystems.io`, backup `shaunpritchard1@gmail.com`, and the inbox that should receive general contact messages. Both careers inboxes should be private and protected with MFA. The primary and backup mailing addresses are configured server-side.
- [ ] Confirm where each primary inbox actually terminates. If the domain address forwards to the same Gmail account, the backup bypasses a forwarding failure but does not provide a separate mailbox.
- [ ] Choose the public reply-to address for applicant questions and confirm which intake addresses you want visible on the site.
- [ ] Add the needed ImprovMX aliases and send a test message from another mailbox. Use the inbound DNS records shown in your ImprovMX dashboard. If Google Workspace or another provider already receives mail for the root domain, review the existing MX records before replacing them. [ImprovMX setup](https://improvmx.com/guides/getting-started-with-improvmx)
- [ ] Add and verify a transactional sending subdomain in Resend, such as `mail.alphasystems.io`. Add the SPF and DKIM records Resend provides. Keep existing DNS records in place unless they must change, and check the DMARC policy before launch. [Resend domain setup](https://resend.com/docs/dashboard/domains/introduction)
- [ ] Set a Resend sending key and a verified From address in the host’s secret settings. Use a scoped sending key where available. Send me the names of the configured settings and tell me when they’re ready. Keep the key itself out of chat, commits, and documentation.
- [ ] Choose the production host with Next.js Node runtime support and confirm its HTTPS hostname. The existing static preview cannot run the protected form routes. Configure a fresh careers code and a separate random session secret of at least 32 characters. Share candidate access codes through your hiring channel.
- [ ] Review the applicant NDA with counsel, confirm the roles and jurisdictions you hire in, and approve the exact displayed version before accepting signatures. Decide who may see hiring packets, where they are retained, and when they are deleted. See the [hiring rollout plan](2026-11-28-careers-rollout.md).
- [ ] If you want marketing updates, confirm the MailerLite group. Use a separate opt-in with double opt-in. Keep application details and contact inquiries out of marketing lists unless someone independently subscribes. [MailerLite double opt-in](https://www.mailerlite.com/help/how-to-use-double-opt-in-when-collecting-subscribers)

## Runtime settings

| Setting | Fill in |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical HTTPS website |
| `RESEND_API_KEY` | Server-only sending credential |
| `TRANSACTIONAL_FROM` | Verified From address, e.g. `Alpha Systems <notifications@mail.alphasystems.io>` |
| `CONTACT_NOTIFY_TO` | General contact destination |
| `CAREERS_NOTIFY_TO` | Primary hiring mailbox |
| `CAREERS_NOTIFY_FALLBACK_TO` | Backup hiring mailbox |
| `CAREERS_ACCESS_CODE` | Private invite code |
| `CAREERS_SESSION_SECRET` | Separate random server secret |
| `CAREERS_NDA_APPROVED_VERSION` | Version shown in the applicant NDA once approved |

## After you configure it

1. I’ll send synthetic contact and hiring submissions and check the received messages at the mailbox, including Reply-To and spam placement.
2. I’ll verify the applicant receives the signed NDA only, and the employer receives the application PDF, signed NDA, and uploaded documents.
3. I’ll check primary rejection and backup delivery. A message accepted by the provider may still bounce later. Add a verified bounce webhook and a staff alert if automatic backup after a downstream bounce is required.
4. I’ll confirm the live routes are HTTPS-only and add shared rate limits or CAPTCHA at the production edge before public traffic. The local form limiting is per process.
