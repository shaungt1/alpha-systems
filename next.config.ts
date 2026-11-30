import type { NextConfig } from "next"
import { fileURLToPath } from "node:url"

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  outputFileTracingIncludes: { "/api/careers/submit": ["./node_modules/@fontsource/noto-sans/files/noto-sans-latin-*-normal.woff"] },
  async redirects() {
    return [
      { source: "/resume", destination: "/team", permanent: true },
      { source: "/projects", destination: "/case-studies", permanent: true },
      { source: "/mission", destination: "/about", permanent: true },
    ]
  },
}

export default nextConfig
