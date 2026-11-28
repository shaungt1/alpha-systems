import type { MetadataRoute } from "next"
import { pages } from "@/lib/page-content"
import { brand } from "@/lib/site"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/project-builder", ...Object.keys(pages).filter((page) => page !== "client-access").map((page) => `/${page}`)]
    .map((path) => ({ url: new URL(path, brand.url).toString() }))
}
