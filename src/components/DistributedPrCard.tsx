"use client";

import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import type { Tool } from "@/lib/schema";
import type { ResolvedCtaLink } from "@/lib/affiliate";
import { AffiliateCta } from "./AffiliateCta";

export function DistributedPrCard({
  tool,
  cta,
  badgeText,
  headline,
  description,
}: {
  tool: Tool;
  cta: ResolvedCtaLink;
  badgeText: string;
  headline: string;
  description: string;
}) {
  return (
    <aside
      aria-label={`${tool.name}の注目ポイント`}
      className="rounded-2xl border border-amber-200/90 bg-gradient-to-br from-amber-50/90 via-white to-teal-50/50 p-5 shadow-xs"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {badgeText}
            </span>
            {cta.isAffiliate && (
              <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                PR
              </span>
            )}
            <span className="text-xs font-semibold text-slate-500">
              {tool.vendor}
            </span>
          </div>

          <h3 className="mt-2 text-base font-extrabold text-slate-900 sm:text-lg">
            {tool.name}：{headline}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {description}
          </p>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {tool.officialHighlights.slice(0, 3).map((hl) => (
              <span
                key={hl}
                className="inline-flex items-center rounded-lg border border-amber-200/70 bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                ✓ {hl}
              </span>
            ))}
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-56">
          <AffiliateCta
            cta={cta}
            officialPricingUrl={tool.pricingUrl}
            toolName={tool.name}
            size="lg"
          />
          <Link
            href={`/tools/${tool.slug}/`}
            className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            料金内訳を詳しく見る
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
