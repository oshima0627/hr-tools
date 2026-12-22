import type { Metadata } from "next";
import type { SiteConfig, Tool } from "./schema";

export function buildPageMetadata(
  site: SiteConfig,
  opts: {
    title: string;
    description: string;
    path: string;
  }
): Metadata {
  const url = new URL(opts.path, site.siteUrl).toString();
  const fullTitle =
    opts.path === "/" ? opts.title : `${opts.title}｜${site.siteName}`;

  return {
    title: fullTitle,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      url,
      siteName: site.siteName,
      title: fullTitle,
      description: opts.description,
      images: [
        {
          url: new URL("/og-default.svg", site.siteUrl).toString(),
          width: 1200,
          height: 630,
          alt: site.siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: opts.description,
      images: [new URL("/og-default.svg", site.siteUrl).toString()],
    },
  };
}

export function buildWebsiteJsonLd(site: SiteConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.siteName,
    url: site.siteUrl,
    description: site.description,
    publisher: {
      "@type": "Organization",
      name: site.operator.organization,
      url: site.operator.website,
    },
  };
}

export function buildBreadcrumbJsonLd(
  site: SiteConfig,
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: new URL(item.path, site.siteUrl).toString(),
    })),
  };
}

export function buildSoftwareJsonLd(site: SiteConfig, tool: Tool) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: tool.summary,
    url: new URL(`/tools/${tool.slug}/`, site.siteUrl).toString(),
    publisher: {
      "@type": "Organization",
      name: tool.vendor,
    },
    sameAs: tool.pricingUrl,
  };
}
