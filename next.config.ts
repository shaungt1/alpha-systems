import type { NextConfig } from "next"
import { fileURLToPath } from "node:url"

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  ...(process.env.ALPHA_STATIC_EXPORT === "1" ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : {}),
}

export default nextConfig
