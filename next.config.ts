import type { NextConfig } from "next"
import { fileURLToPath } from "node:url"

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  outputFileTracingIncludes: { "/api/careers/submit": ["./node_modules/@fontsource/noto-sans/files/noto-sans-latin-*-normal.woff"] },
}

export default nextConfig
