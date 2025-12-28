import type { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.lagorithreads.co.in"
  const pages = ["", "/shop/new", "/shop/men", "/shop/women", "/shop/kids"]

  const staticRoutes = pages.map((page) => ({
    url: `${baseUrl}${page}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: page === "" ? 1.0 : 0.9,
  }))

  return staticRoutes
}
