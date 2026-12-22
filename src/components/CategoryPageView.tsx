import {
  affiliateConfig,
  getCategoryMeta,
  getToolsByCategory,
  pricingData,
  siteConfig,
} from "@/lib/data";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import type { CategoryId } from "@/lib/schema";
import { Breadcrumbs } from "./Breadcrumbs";
import { PrBanner } from "./PrBanner";
import { PricingSimulator } from "./PricingSimulator";
import { AmazonBooksSection } from "./AmazonBooksSection";

export function CategoryPageView({ categoryId }: { categoryId: CategoryId }) {
  const category = getCategoryMeta(categoryId);
  const tools = getToolsByCategory(categoryId);

  const breadcrumbLd = buildBreadcrumbJsonLd(siteConfig, [
    { name: "ホーム", path: "/" },
    { name: category.name, path: `/${category.slug}/` },
  ]);

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <Breadcrumbs
        items={[{ name: "ホーム", path: "/" }, { name: category.name }]}
      />

      <PrBanner />

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
        <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
          {category.name}・{tools.length}サービス比較
        </span>
        <h1 className="mt-2.5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
          {category.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {category.description}
        </p>

        <ul className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
          {category.keyPoints.map((pt) => (
            <li key={pt} className="flex items-start gap-2">
              <span className="font-bold text-teal-700">•</span>
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </section>

      <PricingSimulator
        tools={tools}
        categories={pricingData.categories}
        affiliateConfig={affiliateConfig}
        lockedCategory={categoryId}
      />

      <AmazonBooksSection
        categoryId={categoryId}
        heading={`${category.shortName}の導入・運用に役立つ関連実務書（Amazon検索）`}
      />
    </div>
  );
}
