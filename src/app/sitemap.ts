import type { MetadataRoute } from "next";
import { pricingData, siteConfig } from "@/lib/data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(`${pricingData.updatedAt}T00:00:00+09:00`);
  const base = siteConfig.siteUrl;

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified, changeFrequency: "weekly", priority: 1.0 },
    ...pricingData.categories.map((cat) => ({
      url: `${base}/${cat.slug}/`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    {
      url: `${base}/about/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${base}/privacy/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const toolPages: MetadataRoute.Sitemap = pricingData.tools.map((tool) => ({
    url: `${base}/tools/${tool.slug}/`,
    lastModified: new Date(`${tool.checkedAt}T00:00:00+09:00`),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticPages, ...toolPages];
}
