import Link from "next/link"
import Image from "next/image"
import { footerGroups, navigation, utilityLinks } from "@/lib/site"
import { MobileNavigation } from "@/components/mobile-navigation"

export function BrandMark({ size = 38 }: { size?: number }) {
  return <Image src="/alpha-one.svg" width={size} height={size} alt="" loading="eager" unoptimized />
}

export function BrandLockup() {
  return <Link href="/" className="wordmark" aria-label="Alpha Systems home"><BrandMark /> <span>ALPHA <span>SYSTEMS</span></span></Link>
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
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <BrandLockup />
          <p>Applied AI, software and hardware engineering.<br />A division of Pritchard Company LLC.</p>
        </div>
        {footerGroups.map(([label, links]) => (
          <div key={label}><h2>{label}</h2>{links.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}</div>
        ))}
      </div>
      <div className="shell footer-base"><span>© {new Date().getUTCFullYear()} Pritchard Company LLC</span><nav aria-label="Website policies">{utilityLinks.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}</nav></div>
    </footer>
  )
}
