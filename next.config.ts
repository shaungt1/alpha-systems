import type { NextConfig } from "next"
import { fileURLToPath } from "node:url"

const fonts = "./node_modules/@fontsource/noto-sans/files/noto-sans-latin-*-normal.woff"

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  outputFileTracingIncludes: {
    "/api/careers/submit": [fonts],
    "/api/nda": [fonts],
    "/api/builder": [fonts],
  },
}

export default nextConfig
