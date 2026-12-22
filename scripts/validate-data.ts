import fs from "node:fs";
import path from "node:path";
import {
  AffiliateLinksSchema,
  AmazonAssociatesSchema,
  PricingDataSchema,
  SiteConfigSchema,
} from "../src/lib/schema";

const root = process.cwd();

function readJson(relPath: string) {
  const full = path.join(root, relPath);
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function main() {
  const pricing = PricingDataSchema.parse(readJson("data/pricing-data.json"));
  const affiliate = AffiliateLinksSchema.parse(
    readJson("data/affiliate-links.json")
  );
  const amazon = AmazonAssociatesSchema.parse(
    readJson("data/amazon-associates.json")
  );
  const site = SiteConfigSchema.parse(readJson("data/site.json"));

  const slugs = new Set<string>();
  let totalPlans = 0;

  for (const tool of pricing.tools) {
    if (slugs.has(tool.slug)) {
      throw new Error(`重複したツールslugです: ${tool.slug}`);
    }
    slugs.add(tool.slug);

    if (!tool.categories.includes(tool.primaryCategory)) {
      throw new Error(
        `${tool.slug}: primaryCategory (${tool.primaryCategory}) が categories に含まれていません`
      );
    }

    const planIds = new Set<string>();
    for (const plan of tool.plans) {
      if (planIds.has(plan.id)) {
        throw new Error(`${tool.slug}: 重複したプランIDです: ${plan.id}`);
      }
      planIds.add(plan.id);
      totalPlans += 1;
    }

    if (!planIds.has(tool.defaultPlanId)) {
      throw new Error(
        `${tool.slug}: defaultPlanId (${tool.defaultPlanId}) が plans に存在しません`
      );
    }

    if (!(tool.slug in affiliate.slots)) {
      throw new Error(
        `affiliate-links.json に ${tool.slug} のスロットがありません`
      );
    }
  }

  for (const slotKey of Object.keys(affiliate.slots)) {
    if (!slugs.has(slotKey)) {
      throw new Error(
        `affiliate-links.json に存在しないツールslugがあります: ${slotKey}`
      );
    }
  }

  console.log(
    `[validate] OK: ${pricing.tools.length} tools, ${totalPlans} plans, ${pricing.categories.length} categories, site=${site.siteUrl}, amazonTag=${amazon.trackingId} (enabled=${amazon.affiliateEnabled})`
  );
}

main();
