import type { Metadata } from "next";
import { amazonConfig, siteConfig } from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = buildPageMetadata(siteConfig, {
  title: "プライバシーポリシー・広告開示・免責事項",
  description:
    "採用・人事ツール見積もり帳のプライバシーポリシー、アフィリエイト広告およびAmazonアソシエイトの開示、免責事項を掲載しています。",
  path: "/privacy/",
});

export default function PrivacyPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd(siteConfig, [
    { name: "ホーム", path: "/" },
    { name: "プライバシーポリシー・免責事項", path: "/privacy/" },
  ]);

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <Breadcrumbs
        items={[
          { name: "ホーム", path: "/" },
          { name: "プライバシーポリシー・免責事項" },
        ]}
      />

      <article className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
          プライバシーポリシー・広告開示・免責事項
        </h1>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-extrabold text-slate-900">
            1. 広告・アフィリエイトプログラムについて
          </h2>
          <p>{siteConfig.prBanner}</p>
          <p>
            当サイトでは、もしもアフィリエイト・A8.net等のアフィリエイトプログラムを利用する場合があります。提携済みサービスのリンクには「PR」または広告である旨を明記し、未提携サービスは公式料金ページへ直接リンクしています。
          </p>
          <p>{amazonConfig.disclosureText}</p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-extrabold text-slate-900">
            2. 免責事項
          </h2>
          <p>{siteConfig.disclaimer}</p>
          <p>
            当サイトの試算結果や掲載情報を利用したことによって生じたいかなる損害についても、運営者は一切の責任を負いかねます。導入・契約の最終判断は必ず各サービス提供元の公式見積もりおよび利用規約をご確認ください。
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-extrabold text-slate-900">
            3. アクセス解析・個人情報の取り扱い
          </h2>
          <p>
            当サイトでは、サイト改善のためアクセス状況の統計情報を収集する場合がありますが、個人を特定するものではありません。お問い合わせメール（{siteConfig.operator.email}）を通じてお預かりした個人情報は、ご回答および必要なご連絡のみに利用し、法令に基づく場合を除き第三者へ提供しません。
          </p>
        </section>
      </article>
    </div>
  );
}
