import type { MetadataRoute } from "next"
import { brand } from "@/lib/site"

export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/client-access" }, sitemap: new URL("/sitemap.xml", brand.url).toString() }
}
