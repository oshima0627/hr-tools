"use client";

import { ExternalLink } from "lucide-react";
import type { ResolvedCtaLink } from "@/lib/affiliate";

export function AffiliateCta({
  cta,
  officialPricingUrl,
  toolName,
  size = "md",
}: {
  cta: ResolvedCtaLink;
  officialPricingUrl: string;
  toolName: string;
  size?: "md" | "lg";
}) {
  const btnPadding =
    size === "lg" ? "min-h-[48px] px-5 py-3 text-sm" : "min-h-[44px] px-4 py-2.5 text-sm";

  return (
    <div className="flex flex-col gap-1.5">
      <a
        href={cta.href}
        target="_blank"
        rel={cta.rel}
        referrerPolicy={cta.referrerPolicy}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 font-bold text-white shadow-xs transition hover:bg-teal-800 active:scale-[0.99] ${btnPadding}`}
      >
        <span>{cta.ctaLabel}</span>
        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
      </a>

      {cta.isAffiliate && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            <span className="mr-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 font-bold text-amber-800">
              PR
            </span>
            {cta.disclosureNote ?? "広告リンク"}
          </span>
          <a
            href={officialPricingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-slate-700"
          >
            {toolName}公式料金出典
          </a>
        </div>
      )}

      {cta.isAffiliate && cta.impressionUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cta.impressionUrl}
          alt=""
          width={1}
          height={1}
          loading="lazy"
          style={cta.asp === "moshimo" ? { border: "none" } : undefined}
          className="pointer-events-none h-px w-px opacity-0"
        />
      )}
    </div>
  );
}
