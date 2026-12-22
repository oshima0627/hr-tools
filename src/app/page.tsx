import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  FileCheck2,
  Award,
  Wallet,
  ShieldCheck,
} from "lucide-react";
import {
  affiliateConfig,
  pricingData,
  siteConfig,
} from "@/lib/data";
import { PrBanner } from "@/components/PrBanner";
import { PricingSimulator } from "@/components/PricingSimulator";
import { AmazonBooksSection } from "@/components/AmazonBooksSection";
import type { CategoryId } from "@/lib/schema";

const CATEGORY_ICONS: Record<CategoryId, typeof Briefcase> = {
  ats: Briefcase,
  labor: FileCheck2,
  evaluation: Award,
  payroll: Wallet,
};

export default function HomePage() {
  const totalTools = pricingData.tools.length;
  const totalPlans = pricingData.tools.reduce(
    (sum, t) => sum + t.plans.length,
    0
  );

  return (
    <div className="space-y-8">
      {/* Compact Hero + PR Notice */}
      <section className="space-y-4">
        <PrBanner />

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-teal-800">
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              公式料金ページ一次情報のみ収録
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
              最終確認日：{pricingData.updatedAt}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
              4領域・{totalTools}サービス・{totalPlans}プラン
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-4xl">
            {siteConfig.siteName}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
            採用管理（ATS）・労務管理・人事評価・給与計算ツールの月額・年額コストを、従業員数と月間新規候補者数から即試算。税抜の公式額は10%税込換算で横並び比較し、料金非公開のサービスは推測せず「要見積もり」と明記しています。
          </p>
        </div>
      </section>

      {/* Main Hero Feature: Interactive Pricing Simulator */}
      <PricingSimulator
        tools={pricingData.tools}
        categories={pricingData.categories}
        affiliateConfig={affiliateConfig}
      />

      {/* Bento Grid: 4 Domain Comparison Pages */}
      <section aria-label="4領域別の詳細比較" className="space-y-4 pt-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            領域別の公式料金比較ページ
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            導入目的ごとの料金構造の違い・注意点とあわせて各社を比較できます。
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {pricingData.categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const toolsInCat = pricingData.tools.filter((t) =>
              t.categories.includes(cat.id)
            );
            return (
              <Link
                key={cat.id}
                href={`/${cat.slug}/`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-teal-500 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition group-hover:bg-teal-700 group-hover:text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                      {toolsInCat.length}サービス収録
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold text-slate-900 group-hover:text-teal-800">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {cat.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {toolsInCat.slice(0, 4).map((t) => (
                      <span
                        key={t.slug}
                        className="rounded-md bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-teal-700">
                  <span>{cat.shortName}の比較・試算ページへ</span>
                  <ArrowRight
                    className="h-4 w-4 transition group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Methodology & Trust */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-slate-900">
          当サイトの料金計算ルール（一次情報厳守）
        </h2>
        <div className="mt-3 grid gap-3 text-xs leading-relaxed text-slate-600 sm:grid-cols-3 sm:text-sm">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-bold text-slate-900">1. 税込換算の統一ルール</p>
            <p className="mt-1">
              公式が税抜表記のサービスは10%税込を主表示（税抜額を併記）。公式税込表記や税区分未記載の金額は1.1倍せず公式表記どおりに表示します。
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-bold text-slate-900">2. 非公開価格の推測なし</p>
            <p className="mt-1">
              公式サイトで金額が非公開・個別見積もりのプランには推測月額を作らず、「要見積もり」および公式公開の下限目安のみを明記します。
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-bold text-slate-900">3. 初期費用・改定注記の併記</p>
            <p className="mt-1">
              オフィスステーションの初期登録料（税込110,000円）や、マネーフォワードの共通基本料金・2027年6月改定予定などの公式注記を隠さず表示します。
            </p>
          </div>
        </div>
      </section>

      {/* Practical HR Books */}
      <AmazonBooksSection
        categoryId="labor"
        heading="採用・労務・給与の実務理解に役立つ書籍（Amazon検索）"
      />
    </div>
  );
}
