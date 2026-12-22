import Link from "next/link";
import { amazonConfig, pricingData, siteConfig } from "@/lib/data";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-base font-extrabold text-slate-900">
              {siteConfig.siteName}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {siteConfig.description}
            </p>
            <p className="mt-3 text-xs text-slate-500">
              料金データ最終確認日: {pricingData.updatedAt}
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              領域別比較
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {pricingData.categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/${cat.slug}/`}
                    className="text-slate-700 hover:text-teal-700 hover:underline"
                  >
                    {cat.name}の料金比較
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              サイト情報・運営
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/about/"
                  className="text-slate-700 hover:text-teal-700 hover:underline"
                >
                  運営者情報（{siteConfig.operator.organization}）
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy/"
                  className="text-slate-700 hover:text-teal-700 hover:underline"
                >
                  プライバシーポリシー・広告開示・免責事項
                </Link>
              </li>
              <li>
                <a
                  href={siteConfig.operator.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-700 hover:text-teal-700 hover:underline"
                >
                  AI伴走・業務自動化のご相談（Nexeed Lab）
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 space-y-2 border-t border-slate-100 pt-6 text-xs leading-relaxed text-slate-500">
          <p>{siteConfig.disclaimer}</p>
          <p>{amazonConfig.disclosureText}</p>
          <p className="pt-2 text-slate-400">
            © {new Date().getFullYear()} {siteConfig.operator.organization} /{" "}
            {siteConfig.siteName}
          </p>
        </div>
      </div>
    </footer>
  );
}
