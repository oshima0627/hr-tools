import pricingRaw from "@data/pricing-data.json";
import affiliateRaw from "@data/affiliate-links.json";
import amazonRaw from "@data/amazon-associates.json";
import siteRaw from "@data/site.json";
import {
  AffiliateLinksSchema,
  AmazonAssociatesSchema,
  PricingDataSchema,
  SiteConfigSchema,
  type AffiliateLinksConfig,
  type AmazonAssociatesConfig,
  type CategoryId,
  type CategoryMeta,
  type PricingData,
  type SiteConfig,
  type Tool,
} from "./schema";

export const pricingData: PricingData = PricingDataSchema.parse(pricingRaw);
export const affiliateConfig: AffiliateLinksConfig =
  AffiliateLinksSchema.parse(affiliateRaw);
export const amazonConfig: AmazonAssociatesConfig =
  AmazonAssociatesSchema.parse(amazonRaw);
export const siteConfig: SiteConfig = SiteConfigSchema.parse(siteRaw);

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  const found = pricingData.categories.find((c) => c.id === id);
  if (!found) throw new Error(`Unknown category: ${id}`);
  return found;
}

export function getToolsByCategory(id: CategoryId): Tool[] {
  return pricingData.tools.filter((t) => t.categories.includes(id));
}

export function getToolBySlug(slug: string): Tool | undefined {
  return pricingData.tools.find((t) => t.slug === slug);
}
