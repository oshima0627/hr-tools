import { BookOpen, ExternalLink } from "lucide-react";
import { amazonConfig } from "@/lib/data";
import { buildAmazonSearchUrl } from "@/lib/amazon";
import type { CategoryId } from "@/lib/schema";

export function AmazonBooksSection({
  categoryId,
  heading = "導入・運用に役立つ関連実務書（Amazon検索）",
}: {
  categoryId: CategoryId;
  heading?: string;
}) {
  const books = amazonConfig.categories[categoryId] ?? [];
  if (books.length === 0) return null;

  return (
    <section
      aria-label="関連実務書"
      className="mt-12 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
            {heading}
          </h2>
          <p className="text-xs text-slate-500">
            ツール選定とあわせて実務の全体像を押さえるための定番テーマ検索
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {books.map((book) => {
          const href = buildAmazonSearchUrl(book.searchQuery, amazonConfig);
          return (
            <div
              key={book.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{book.title}</p>
                <p className="mt-0.5 text-xs font-medium text-teal-800">
                  {book.subtitle}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {book.whyUseful}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  対象：{book.targetReader}
                </p>
              </div>
              <a
                href={href}
                target="_blank"
                rel={
                  amazonConfig.affiliateEnabled
                    ? "sponsored noopener noreferrer"
                    : "noopener noreferrer"
                }
                className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-teal-600 hover:text-teal-800"
              >
                <span>Amazonで関連書籍を探す</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] text-slate-400">
        ※ 書籍の最新価格・在庫はAmazon.co.jpの検索結果ページにてご確認ください。
      </p>
    </section>
  );
}
