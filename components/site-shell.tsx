import Link from "next/link"
import Image from "next/image"
import { Camera, CodeXml, Play } from "lucide-react"
import { company, footerGroups, navigation, utilityLinks } from "@/lib/site"
import { MobileNavigation } from "@/components/mobile-navigation"
import { LightRays } from "@/components/ui/light-rays"
import { GlowingEffect } from "@/components/ui/glowing-effect"
import { alphaMarks } from "@/lib/brand-marks"

const socialProfiles = [
  ["X", process.env.NEXT_PUBLIC_SOCIAL_X, "𝕏"],
  ["Facebook", process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK, "f"],
  ["Instagram", process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM, <Camera key="camera" size={17} aria-hidden="true" />],
  ["LinkedIn", process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN, "in"],
  ["GitHub", process.env.NEXT_PUBLIC_SOCIAL_GITHUB, <CodeXml key="code" size={17} aria-hidden="true" />],
  ["YouTube", process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE, <Play key="play" size={15} aria-hidden="true" />],
] as const

function validSocial(profile: string | undefined) {
  if (!profile) return false
  try { return new URL(profile).protocol === "https:" }
  catch { return false }
}

export function BrandMark({ size = 38, variant = "plain", surface = "dark" }: {
  size?: number
  variant?: keyof typeof alphaMarks
  surface?: keyof typeof alphaMarks.plain
}) {
  return <Image src={alphaMarks[variant][surface]} width={size} height={size} alt="" />
}

export function BrandLockup() {
  return <Link href="/" className="wordmark" aria-label="Alpha Systems home"><BrandMark variant="orbit" size={48} /> <span>ALPHA <span>SYSTEMS</span></span></Link>
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell nav-row">
        <BrandLockup />
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}
        </nav>
        <Link href="/project-builder" className="action outline nav-cta">Project Builder</Link>
        <MobileNavigation />
      </div>
    </header>
  )
}

export function SiteFooter() {
  const profiles = socialProfiles.filter(([, href]) => validSocial(href))
  return (
    <footer className="site-footer">
      <LightRays className="footer-light-rays" />
      <div className="shell footer-grid">
        <div>
          <BrandLockup />
          <p>Applied AI, software and hardware engineering.<br />A division of Pritchard Company LLC.</p>
          <p><a className="text-link" href={company.phoneHref}>{company.phone}</a></p>
          {profiles.length > 0 && <nav className="footer-social" aria-label="Alpha Systems social profiles">{profiles.map(([name, href, icon]) =>
            <a key={name} href={href} aria-label={name}><span aria-hidden="true">{icon}</span></a>)}</nav>}
        </div>
        {footerGroups.map(([label, links]) => (
          <div key={label} className="footer-link-group spectral-card"><h2>{label}</h2>{links.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}
            <GlowingEffect className="spectral-border" glow disabled={false} spread={32} proximity={8} inactiveZone={.01} />
          </div>
        ))}
      </div>
      <div className="shell footer-base"><span>© {new Date().getUTCFullYear()} {company.name} · {company.tagline} — {company.legal} · <a href={company.phoneHref}>{company.phone}</a></span><nav aria-label="Website policies">{utilityLinks.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}</nav></div>
    </footer>
  )
}
