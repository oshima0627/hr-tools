import { Info } from "lucide-react";
import { siteConfig } from "@/lib/data";

export function PrBanner() {
  return (
    <div
      role="note"
      aria-label="広告・PRに関する表記"
      className="rounded-xl border border-slate-200 bg-slate-100/80 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600"
    >
      <div className="flex items-start gap-2">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <p>{siteConfig.prBanner}</p>
      </div>
    </div>
  );
}
