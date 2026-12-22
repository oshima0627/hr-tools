import Link from "next/link";
import { Calculator } from "lucide-react";
import { pricingData, siteConfig } from "@/lib/data";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 text-slate-900 no-underline"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
            <Calculator className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="truncate text-base font-extrabold tracking-tight sm:text-lg">
            {siteConfig.siteName}
          </span>
        </Link>

        <nav
          aria-label="主要カテゴリ"
          className="hidden items-center gap-1 md:flex"
        >
          {pricingData.categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/${cat.slug}/`}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-teal-50 hover:text-teal-800"
            >
              {cat.shortName}
            </Link>
          ))}
          <Link
            href="/about/"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            運営者情報
          </Link>
        </nav>
      </div>

      {/* Mobile compact domain nav (wraps cleanly without horizontal scroll) */}
      <nav
        aria-label="モバイルカテゴリ"
        className="border-t border-slate-100 bg-slate-50/70 px-3 py-2 md:hidden"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-1.5">
          {pricingData.categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/${cat.slug}/`}
              className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-xs active:bg-teal-50"
            >
              {cat.shortName}
            </Link>
          ))}
          <Link
            href="/about/"
            className="inline-flex min-h-[36px] items-center rounded-lg px-2 py-1 text-xs font-medium text-slate-600"
          >
            運営者情報
          </Link>
        </div>
      </nav>
    </header>
  );
}
