import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({
  items,
}: {
  items: { name: string; path?: string }[];
}) {
  return (
    <nav aria-label="パンくずリスト" className="mb-4 text-xs text-slate-500">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.name} className="inline-flex items-center gap-1">
              {idx > 0 && (
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              )}
              {item.path && !isLast ? (
                <Link
                  href={item.path}
                  className="hover:text-teal-700 hover:underline"
                >
                  {item.name}
                </Link>
              ) : (
                <span className="font-medium text-slate-700">{item.name}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
