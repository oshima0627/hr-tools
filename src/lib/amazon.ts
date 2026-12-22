import type { AmazonAssociatesConfig } from "./schema";

export function buildAmazonSearchUrl(
  searchQuery: string,
  config: AmazonAssociatesConfig
): string {
  const params = new URLSearchParams({ k: searchQuery });
  if (config.affiliateEnabled && config.trackingId) {
    params.set("tag", config.trackingId);
  }
  return `https://www.amazon.co.jp/s?${params.toString()}`;
}
