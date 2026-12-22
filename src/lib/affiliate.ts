import type { AffiliateLinksConfig, AffiliateSlot } from "./schema";

export interface ResolvedCtaLink {
  href: string;
  isAffiliate: boolean;
  asp: string | null;
  rel: string;
  referrerPolicy: "no-referrer-when-downgrade" | "strict-origin-when-cross-origin";
  impressionUrl: string | null;
  ctaLabel: string;
  disclosureNote: string | null;
}

export function resolveCtaLink(
  slug: string,
  officialPricingUrl: string,
  config: AffiliateLinksConfig
): ResolvedCtaLink {
  const slot: AffiliateSlot | undefined = config.slots[slug];

  if (!slot) {
    return {
      href: officialPricingUrl,
      isAffiliate: false,
      asp: null,
      rel: "noopener noreferrer",
      referrerPolicy: "strict-origin-when-cross-origin",
      impressionUrl: null,
      ctaLabel: "公式料金ページを見る",
      disclosureNote: null,
    };
  }

  if (typeof slot === "string") {
    return {
      href: slot,
      isAffiliate: true,
      asp: "other",
      rel: "sponsored noopener noreferrer",
      referrerPolicy: "no-referrer-when-downgrade",
      impressionUrl: null,
      ctaLabel: "公式サイトで詳細を見る（PR）",
      disclosureNote: "広告リンク（PR）",
    };
  }

  const rel =
    slot.asp === "a8"
      ? "noopener noreferrer nofollow sponsored"
      : "sponsored noopener noreferrer";

  return {
    href: slot.url,
    isAffiliate: true,
    asp: slot.asp,
    rel,
    referrerPolicy: "no-referrer-when-downgrade",
    impressionUrl: slot.impressionUrl ?? null,
    ctaLabel: slot.ctaLabel ?? "公式サイトで詳細を見る（PR）",
    disclosureNote: slot.disclosureNote ?? "広告リンク（PR）",
  };
}
