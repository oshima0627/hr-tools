import test from "node:test";
import assert from "node:assert/strict";
import {
  affiliateConfig,
  amazonConfig,
  pricingData,
  siteConfig,
} from "../src/lib/data";
import { AffiliateLinksSchema } from "../src/lib/schema";
import { resolveCtaLink } from "../src/lib/affiliate";
import { buildAmazonSearchUrl } from "../src/lib/amazon";

test("全ツール・全プランに https:// pricingUrl と checkedAt が設定されている", () => {
  assert.ok(pricingData.tools.length >= 19, "19サービス以上収録されていること");
  for (const tool of pricingData.tools) {
    assert.ok(tool.pricingUrl.startsWith("https://"), `${tool.slug} pricingUrl`);
    assert.match(tool.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
    for (const plan of tool.plans) {
      assert.ok(plan.pricingUrl.startsWith("https://"), `${plan.id} pricingUrl`);
      assert.match(plan.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
    }
  }
});

test("一次未確認のAirワーク採用管理・engageは初期データに含まれない", () => {
  const slugs = pricingData.tools.map((t) => t.slug);
  assert.equal(slugs.includes("airwork"), false);
  assert.equal(slugs.includes("engage"), false);
});

test("マネーフォワード系ツールに共通基本料金・2027年6月改定予定の注記がある", () => {
  const mfTools = pricingData.tools.filter((t) => t.slug.startsWith("mf-cloud-"));
  assert.equal(mfTools.length, 3);
  for (const t of mfTools) {
    const joined = t.officialNotes.join(" ");
    assert.ok(joined.includes("1回"), `${t.slug} 共通基本料金注記`);
    assert.ok(joined.includes("2027年6月"), `${t.slug} 2027年6月改定注記`);
  }
});

test("オフィスステーション系ツールに初期登録料110,000円（税込）が設定されている", () => {
  const osTools = pricingData.tools.filter((t) => t.slug.startsWith("officestation-"));
  assert.equal(osTools.length, 2);
  for (const t of osTools) {
    assert.equal(t.initialFee?.amount, 110000);
    assert.equal(t.initialFee?.tax, "included");
  }
});

test("アフィリエイトリンク解決ルール: null時は公式URL・PR無し、提携時はASP別rel/referrerPolicyを付与", () => {
  const official = resolveCtaLink(
    "freee-hr",
    "https://www.freee.co.jp/hr/pricing/",
    affiliateConfig
  );
  assert.equal(official.isAffiliate, false);
  assert.equal(official.href, "https://www.freee.co.jp/hr/pricing/");
  assert.equal(official.rel, "noopener noreferrer");

  const mockConfig = AffiliateLinksSchema.parse({
    updatedAt: "2026-12-23",
    slots: {
      "freee-hr": {
        url: "https://af.moshimo.com/af/c/click?a_id=12345",
        asp: "moshimo",
        verifiedAt: "2026-12-23",
        impressionUrl: "https://i.moshimo.com/af/i/impression?a_id=12345",
      },
      "mf-cloud-payroll": {
        url: "https://px.a8.net/svt/ejp?a8mat=TESTCODE",
        asp: "a8",
        checkedAt: "2026-12-23",
        impressionUrl: "https://www19.a8.net/0.gif?a8mat=TESTCODE",
      },
    },
  });

  const moshimo = resolveCtaLink("freee-hr", "https://www.freee.co.jp/hr/pricing/", mockConfig);
  assert.equal(moshimo.isAffiliate, true);
  assert.equal(moshimo.rel, "sponsored noopener noreferrer");
  assert.equal(moshimo.referrerPolicy, "no-referrer-when-downgrade");
  assert.ok(moshimo.impressionUrl?.startsWith("https://"));

  const a8 = resolveCtaLink("mf-cloud-payroll", "https://biz.moneyforward.com/payroll/price/", mockConfig);
  assert.equal(a8.isAffiliate, true);
  assert.equal(a8.rel, "noopener noreferrer nofollow sponsored");
  assert.equal(a8.referrerPolicy, "no-referrer-when-downgrade");

  // http:// やプレースホルダは拒否されること
  assert.throws(() =>
    AffiliateLinksSchema.parse({
      updatedAt: "2026-12-23",
      slots: { "freee-hr": "http://insecure.test/link" },
    })
  );
  assert.throws(() =>
    AffiliateLinksSchema.parse({
      updatedAt: "2026-12-23",
      slots: { "freee-hr": "https://example.com/placeholder" },
    })
  );
});

test("Amazonアソシエイト設定: affiliateEnabled=false時はtag無し、true時はnexeedhr-22を付与", () => {
  assert.equal(amazonConfig.affiliateEnabled, true);
  assert.equal(amazonConfig.trackingId, "nexeedhr-22");

  const urlDisabled = buildAmazonSearchUrl("労務管理 本", {
    ...amazonConfig,
    affiliateEnabled: false,
  });
  assert.ok(urlDisabled.startsWith("https://www.amazon.co.jp/s?k="));
  assert.equal(urlDisabled.includes("tag="), false);

  assert.ok(buildAmazonSearchUrl("労務管理 本", amazonConfig).includes("tag=nexeedhr-22"));

  const urlEnabled = buildAmazonSearchUrl("労務管理 本", {
    ...amazonConfig,
    affiliateEnabled: true,
  });
  assert.ok(urlEnabled.includes("tag=nexeedhr-22"));
  assert.ok(siteConfig.operator.email.includes("nexeed-lab.com"));
});
