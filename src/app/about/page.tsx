import type { Metadata } from "next";
import { ExternalLink, Mail, Building2, ShieldCheck } from "lucide-react";
import { pricingData, siteConfig } from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = buildPageMetadata(siteConfig, {
  title: "運営者情報",
  description:
    "採用・人事ツール見積もり帳の運営者情報（大島 直孝 / Nexeed Lab）、お問い合わせ先、料金データの検証方針を掲載しています。",
  path: "/about/",
});

export default function AboutPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd(siteConfig, [
    { name: "ホーム", path: "/" },
    { name: "運営者情報", path: "/about/" },
  ]);

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <Breadcrumbs
        items={[{ name: "ホーム", path: "/" }, { name: "運営者情報" }]}
      />

      <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
          運営者情報
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          「{siteConfig.siteName}」は、中小企業・成長企業の人事・労務・バックオフィス担当者が、採用管理（ATS）・労務管理・人事評価・給与計算ツールのランニングコストを一次情報ベースで素早く比較できるよう運営しています。
        </p>

        <dl className="mt-6 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/50 text-sm">
          <div className="grid gap-1 p-4 sm:grid-cols-3">
            <dt className="font-bold text-slate-600">サイト名</dt>
            <dd className="font-semibold text-slate-900 sm:col-span-2">
              {siteConfig.siteName}（{siteConfig.siteUrl}）
            </dd>
          </div>
          <div className="grid gap-1 p-4 sm:grid-cols-3">
            <dt className="font-bold text-slate-600">運営者</dt>
            <dd className="font-semibold text-slate-900 sm:col-span-2">
              {siteConfig.operator.name}（{siteConfig.operator.organization} 代表）
            </dd>
          </div>
          <div className="grid gap-1 p-4 sm:grid-cols-3">
            <dt className="font-bold text-slate-600">お問い合わせ</dt>
            <dd className="sm:col-span-2">
              <a
                href={`mailto:${siteConfig.operator.email}`}
                className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {siteConfig.operator.email}
              </a>
            </dd>
          </div>
          <div className="grid gap-1 p-4 sm:grid-cols-3">
            <dt className="font-bold text-slate-600">料金データ確認日</dt>
            <dd className="font-semibold text-slate-900 sm:col-span-2">
              {pricingData.updatedAt}
            </dd>
          </div>
        </dl>

        <section className="mt-8 rounded-2xl border border-teal-200 bg-teal-50/60 p-5">
          <div className="flex items-start gap-3">
            <Building2
              className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                人事・バックオフィス業務のDX・AI伴走支援（Nexeed Lab）
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                採用・労務・給与ツールの選定や周辺業務の自動化、AI活用の内製化支援については、Nexeed Lab 公式サイトよりご相談いただけます。
              </p>
              <a
                href={siteConfig.operator.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                <span>Nexeed Lab 公式サイトを見る</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
          <h2 className="flex items-center gap-1.5 text-base font-extrabold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-teal-700" aria-hidden="true" />
            データ掲載・更新ポリシー
          </h2>
          <p>
            掲載しているすべてのツール・プランについて、公式サイトの一次料金ページURLおよび確認日を管理しています。公式料金が非公開のプランは推測せず「要見積もり」とし、誤った試算が発生しない仕組みを採用しています。料金改定や記載誤りにお気づきの場合は、上記メールアドレスまでご連絡ください。
          </p>
        </section>
      </article>
    </div>
  );
}
