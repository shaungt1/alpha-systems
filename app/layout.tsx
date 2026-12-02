import type { Metadata } from "next"
import { SiteFooter, SiteHeader } from "@/components/site-shell"
import { alphaMarks } from "@/lib/brand-marks"
import { brand } from "@/lib/site"
import "./globals.css"
import "./alpha.css"
import "./home.css"
import "./site-refresh.css"

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: { default: "Alpha Systems | Applied AI & Systems Engineering", template: "%s | Alpha Systems" },
  description: brand.description,
  applicationName: brand.name,
  icons: {
    icon: [
      { url: alphaMarks.plain.dark, type: "image/png", sizes: "512x512" },
      { url: alphaMarks.plain.light, type: "image/png", sizes: "512x512", media: "(prefers-color-scheme: light)" },
    ],
    shortcut: alphaMarks.plain.dark,
  },
  openGraph: { type: "website", siteName: brand.name, description: brand.description },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
