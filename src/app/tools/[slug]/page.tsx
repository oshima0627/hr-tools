import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ArrowLeft,
  Clock,
} from "lucide-react";
import {
  affiliateConfig,
  getCategoryMeta,
  getToolBySlug,
  getToolsByCategory,
  pricingData,
  siteConfig,
} from "@/lib/data";
import {
  calculatePlanCost,
  formatYen,
  isStaleDate,
} from "@/lib/engine";
import { resolveCtaLink } from "@/lib/affiliate";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildSoftwareJsonLd,
} from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PrBanner } from "@/components/PrBanner";
import { AffiliateCta } from "@/components/AffiliateCta";
import { AmazonBooksSection } from "@/components/AmazonBooksSection";

export function generateStaticParams() {
  return pricingData.tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};
  return buildPageMetadata(siteConfig, {
    title: `${tool.name}の公式料金・月額試算`,
    description: `${tool.name}（${tool.vendor}）の公式料金プランと従業員数・候補者数別の月額・年額試算。最終確認日：${tool.checkedAt}。`,
    path: `/tools/${tool.slug}/`,
  });
}

const SAMPLE_SCALES = [10, 30, 100];

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const primaryCat = getCategoryMeta(tool.primaryCategory);
  const cta = resolveCtaLink(tool.slug, tool.pricingUrl, affiliateConfig);
  const stale = isStaleDate(tool.checkedAt);
  const relatedTools = getToolsByCategory(tool.primaryCategory)
    .filter((t) => t.slug !== tool.slug)
    .slice(0, 4);

  const breadcrumbLd = buildBreadcrumbJsonLd(siteConfig, [
    { name: "ホーム", path: "/" },
    { name: primaryCat.name, path: `/${primaryCat.slug}/` },
    { name: tool.name, path: `/tools/${tool.slug}/` },
  ]);
  const softwareLd = buildSoftwareJsonLd(siteConfig, tool);

  const isAts = tool.primaryCategory === "ats";

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareLd) }}
      />

      <Breadcrumbs
        items={[
          { name: "ホーム", path: "/" },
          { name: primaryCat.name, path: `/${primaryCat.slug}/` },
          { name: tool.name },
        ]}
      />

      <PrBanner />

      {/* Header card */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {tool.categories.map((catId) => {
                const c = getCategoryMeta(catId);
                return (
                  <Link
                    key={catId}
                    href={`/${c.slug}/`}
                    className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 hover:bg-teal-100"
                  >
                    {c.name}
                  </Link>
                );
              })}
              {tool.hasFreePlan && (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  無料プランあり
                </span>
              )}
              {stale && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  情報が古い可能性があります
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              {tool.name} の公式料金・試算
            </h1>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              提供元：{tool.vendor} ／ 想定規模：{tool.targetScale} ／ 公式確認日：
              {tool.checkedAt}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {tool.summary}
            </p>

            {tool.initialFee && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
                初期費用：{formatYen(tool.initialFee.amount)}（
                {tool.initialFee.tax === "included" ? "税込" : "税抜"}）—{" "}
                {tool.initialFee.note}
              </div>
            )}

            {tool.officialHighlights.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
                {tool.officialHighlights.map((hl) => (
                  <li key={hl} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                      aria-hidden="true"
                    />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:w-72">
            <p className="text-xs font-bold text-slate-600">
              公式料金・最新条件の確認
            </p>
            <div className="mt-3">
              <AffiliateCta
                cta={cta}
                officialPricingUrl={tool.pricingUrl}
                toolName={tool.name}
                size="lg"
              />
            </div>
            <a
              href={tool.pricingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 break-all text-[11px] text-slate-500 underline hover:text-slate-700"
            >
              <span>公式料金ページ出典</span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Plan breakdown & sample estimates */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900">
          全プラン料金内訳と規模別試算（年払い基準）
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {tool.plans.map((plan) => {
            const samples = SAMPLE_SCALES.map((n) => ({
              scale: n,
              cost: calculatePlanCost(plan, {
                employees: n,
                candidatesPerMonth: n,
                billingCycle: "annual",
              }),
            }));

            return (
              <div
                key={plan.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-slate-900">
                      {plan.name}
                    </h3>
                    {plan.recommended && (
                      <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                        おすすめ
                      </span>
                    )}
                  </div>

                  <div className="mt-3 space-y-2">
                    {samples.map(({ scale, cost }) => (
                      <div
                        key={scale}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                      >
                        <span className="font-semibold text-slate-600">
                          {isAts ? `月間候補者 ${scale}名` : `従業員 ${scale}名`}
                        </span>
                        <span className="tabular-nums font-extrabold text-slate-900">
                          {cost.isQuote
                            ? cost.quoteText ?? "要見積もり"
                            : `${formatYen(cost.monthlyDisplay ?? 0)}/月（年 ${formatYen(cost.annualDisplay ?? 0)}）`}
                        </span>
                      </div>
                    ))}
                  </div>

                  {plan.notes.length > 0 && (
                    <ul className="mt-3 space-y-1 text-xs text-slate-600">
                      {plan.notes.map((n) => (
                        <li key={n}>• {n}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-400">
                  確認日：{plan.checkedAt} ／ 税区分：
                  {plan.tax === "excluded"
                    ? "公式税抜（10%税込換算表示）"
                    : plan.tax === "included"
                      ? "公式税込"
                      : "公式ページに税区分記載なし"}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Official notes */}
      {tool.officialNotes.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-extrabold text-slate-900">
            料金・契約上の公式注記
          </h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {tool.officialNotes.map((note) => (
              <li key={note} className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Related tools */}
      {relatedTools.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900">
            同じ領域（{primaryCat.name}）の他のサービス
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {relatedTools.map((rt) => (
              <Link
                key={rt.slug}
                href={`/tools/${rt.slug}/`}
                className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-teal-500"
              >
                <p className="text-sm font-extrabold text-slate-900">
                  {rt.name}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                  {rt.summary}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="pt-2">
        <Link
          href={`/${primaryCat.slug}/`}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:border-teal-600 hover:text-teal-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {primaryCat.name}の料金シミュレーターへ戻る
        </Link>
      </div>

      <AmazonBooksSection categoryId={tool.primaryCategory} />
    </div>
  );
}
