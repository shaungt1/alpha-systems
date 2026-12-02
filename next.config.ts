import type { NextConfig } from "next"
import { fileURLToPath } from "node:url"

const fonts = "./node_modules/@fontsource/noto-sans/files/noto-sans-latin-*-normal.woff"

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  outputFileTracingIncludes: {
    "/api/careers/submit": [fonts],
    "/api/nda": [fonts],
    "/api/builder": [
      fonts,
      "./node_modules/@fontsource/noto-sans/files/noto-sans-greek-700-normal.woff",
      "./public/logo-deisgns/alpha_systems_dark_star_orbit.png",
      "./public/builder-schematics/print/*.png",
    ],
  },
  async redirects() {
    return [
      { source: "/resume", destination: "/team", permanent: true },
      { source: "/projects", destination: "/case-studies", permanent: true },
      { source: "/mission", destination: "/about", permanent: true },
    ]
  },
}

export default nextConfig
