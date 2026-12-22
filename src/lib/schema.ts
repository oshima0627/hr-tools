import { z } from "zod";

export const CategoryIdSchema = z.enum(["ats", "labor", "evaluation", "payroll"]);
export type CategoryId = z.infer<typeof CategoryIdSchema>;

export const TaxTypeSchema = z.enum(["excluded", "included", "not_stated"]);
export type TaxType = z.infer<typeof TaxTypeSchema>;

export const BillingCycleSchema = z.enum(["annual", "monthly"]);
export type BillingCycle = z.infer<typeof BillingCycleSchema>;

export const CountUnitSchema = z.enum([
  "employees",
  "candidates_month",
  "candidates_year",
]);
export type CountUnit = z.infer<typeof CountUnitSchema>;

const IsoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD形式で指定してください");

const HttpsUrlSchema = z
  .string()
  .url("有効なURLを指定してください")
  .refine((u) => u.startsWith("https://"), "https:// URLのみ許可されます")
  .refine(
    (u) => !/(example\.com|placeholder|todo|xxx|changeme)/i.test(u),
    "プレースホルダURLは禁止です"
  );

export const PriceTierSchema = z.object({
  min: z.number().int().min(0),
  max: z.number().int().min(1).nullable(),
  flatMonthly: z.number().min(0).optional(),
  perUserMonthly: z.number().min(0).optional(),
  quote: z.boolean().optional(),
  label: z.string().optional(),
});
export type PriceTier = z.infer<typeof PriceTierSchema>;

const PlanBaseSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  tax: TaxTypeSchema,
  pricingUrl: HttpsUrlSchema,
  checkedAt: IsoDateSchema,
  recommended: z.boolean().optional(),
  billingNote: z.string().optional(),
  notes: z.array(z.string()).default([]),
});

export const PlanSchema = z.discriminatedUnion("model", [
  PlanBaseSchema.extend({
    model: z.literal("free"),
    maxCount: z.number().int().positive().nullable().optional(),
    countUnit: CountUnitSchema.optional(),
  }),
  PlanBaseSchema.extend({
    model: z.literal("per_user"),
    unitPriceMonthly: z.number().positive(),
    unitPriceAnnualMonthly: z.number().positive().optional(),
    minUsers: z.number().int().positive().optional(),
    onlyAnnual: z.boolean().optional(),
  }),
  PlanBaseSchema.extend({
    model: z.literal("per_user_with_minimum"),
    unitPriceMonthly: z.number().positive(),
    unitPriceAnnualMonthly: z.number().positive().optional(),
    minMonthly: z.number().min(0),
    minAnnualMonthly: z.number().min(0).optional(),
    onlyAnnual: z.boolean().optional(),
  }),
  PlanBaseSchema.extend({
    model: z.literal("base_plus_extra_users"),
    baseMonthly: z.number().min(0).nullable().optional(),
    baseAnnualMonthly: z.number().min(0),
    baseAnnualTotal: z.number().min(0).optional(),
    includedUsers: z.number().int().min(0),
    extraUserPrice: z.number().min(0),
    maxUsers: z.number().int().positive().nullable().optional(),
    onlyAnnual: z.boolean().optional(),
    extraLabel: z.string().optional(),
  }),
  PlanBaseSchema.extend({
    model: z.literal("flat"),
    monthly: z.number().min(0),
    annualMonthly: z.number().min(0).optional(),
    annualTotal: z.number().min(0).optional(),
    maxCount: z.number().int().positive().nullable().optional(),
    countUnit: CountUnitSchema.optional(),
  }),
  PlanBaseSchema.extend({
    model: z.literal("tiered_flat"),
    countUnit: z.enum(["employees", "candidates_month"]),
    tiers: z.array(PriceTierSchema).min(1),
  }),
  PlanBaseSchema.extend({
    model: z.literal("quote"),
    fromMonthly: z.number().positive().optional(),
    fromUnit: z.enum(["company", "user"]).optional(),
    fromTax: TaxTypeSchema.optional(),
    minUsersHint: z.number().int().positive().optional(),
    quoteReason: z.string().min(1),
  }),
]);
export type Plan = z.infer<typeof PlanSchema>;

export const InitialFeeSchema = z.object({
  amount: z.number().min(0),
  tax: TaxTypeSchema,
  note: z.string().min(1),
});
export type InitialFee = z.infer<typeof InitialFeeSchema>;

export const ToolSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  vendor: z.string().min(1),
  categories: z.array(CategoryIdSchema).min(1),
  primaryCategory: CategoryIdSchema,
  summary: z.string().min(1),
  pricingUrl: HttpsUrlSchema,
  checkedAt: IsoDateSchema,
  hasFreePlan: z.boolean(),
  freePlanSummary: z.string().optional(),
  initialFee: InitialFeeSchema.optional(),
  officialHighlights: z.array(z.string()).default([]),
  officialNotes: z.array(z.string()).default([]),
  targetScale: z.string().min(1),
  defaultPlanId: z.string().min(1),
  plans: z.array(PlanSchema).min(1),
});
export type Tool = z.infer<typeof ToolSchema>;

export const CategoryMetaSchema = z.object({
  id: CategoryIdSchema,
  slug: z.string().min(1),
  name: z.string().min(1),
  shortName: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  unitLabel: z.string().min(1),
  keyPoints: z.array(z.string()).min(1),
});
export type CategoryMeta = z.infer<typeof CategoryMetaSchema>;

export const PricingDataSchema = z.object({
  updatedAt: IsoDateSchema,
  taxRate: z.literal(0.1),
  categories: z.array(CategoryMetaSchema).length(4),
  tools: z.array(ToolSchema).min(1),
});
export type PricingData = z.infer<typeof PricingDataSchema>;

export const AffiliateSlotObjectSchema = z
  .object({
    url: HttpsUrlSchema,
    asp: z.enum(["moshimo", "a8", "valuecommerce", "accesstrade", "other"]),
    verifiedAt: IsoDateSchema.optional(),
    checkedAt: IsoDateSchema.optional(),
    impressionUrl: HttpsUrlSchema.optional(),
    ctaLabel: z.string().min(1).optional(),
    disclosureNote: z.string().min(1).optional(),
  })
  .refine((v) => Boolean(v.verifiedAt || v.checkedAt), {
    message: "verifiedAt または checkedAt が必須です",
  });

export const AffiliateSlotSchema = z.union([
  z.null(),
  HttpsUrlSchema,
  AffiliateSlotObjectSchema,
]);
export type AffiliateSlot = z.infer<typeof AffiliateSlotSchema>;

export const AffiliateLinksSchema = z.object({
  updatedAt: IsoDateSchema,
  slots: z.record(z.string(), AffiliateSlotSchema),
});
export type AffiliateLinksConfig = z.infer<typeof AffiliateLinksSchema>;

export const AmazonBookSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  searchQuery: z.string().min(1),
  targetReader: z.string().min(1),
  whyUseful: z.string().min(1),
});
export type AmazonBook = z.infer<typeof AmazonBookSchema>;

export const AmazonAssociatesSchema = z.object({
  affiliateEnabled: z.boolean(),
  trackingId: z.string().regex(/^[a-z0-9-]+$/),
  disclosureText: z.string().min(10),
  categories: z.record(CategoryIdSchema, z.array(AmazonBookSchema).min(1)),
});
export type AmazonAssociatesConfig = z.infer<typeof AmazonAssociatesSchema>;

export const SiteConfigSchema = z.object({
  siteName: z.string().min(1),
  siteUrl: HttpsUrlSchema,
  tagline: z.string().min(1),
  description: z.string().min(1),
  operator: z.object({
    name: z.string().min(1),
    organization: z.string().min(1),
    email: z.string().email(),
    website: HttpsUrlSchema,
  }),
  prBanner: z.string().min(1),
  disclaimer: z.string().min(1),
});
export type SiteConfig = z.infer<typeof SiteConfigSchema>;
