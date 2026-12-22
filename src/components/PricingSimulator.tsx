"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  Users,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Clock,
} from "lucide-react";
import type {
  AffiliateLinksConfig,
  BillingCycle,
  CategoryId,
  CategoryMeta,
  Tool,
} from "@/lib/schema";
import {
  evaluateToolForSimulation,
  formatYen,
  isStaleDate,
} from "@/lib/engine";
import { resolveCtaLink } from "@/lib/affiliate";
import { AffiliateCta } from "./AffiliateCta";
import { DistributedPrCard } from "./DistributedPrCard";

const EMPLOYEE_PRESETS = [5, 10, 30, 50, 100, 300];
const CANDIDATE_PRESETS = [20, 50, 100, 200, 500];

type PriceFilter = "all" | "public_only" | "free_only";
type SortMode = "cheapest" | "default";

const CATEGORY_LABELS: Record<CategoryId, string> = {
  ats: "採用管理（ATS）",
  labor: "労務管理",
  evaluation: "人事評価・タレント管理",
  payroll: "給与計算",
};

export function PricingSimulator({
  tools,
  categories,
  affiliateConfig,
  lockedCategory,
  defaultEmployees = 30,
  defaultCandidates = 50,
}: {
  tools: Tool[];
  categories: CategoryMeta[];
  affiliateConfig: AffiliateLinksConfig;
  lockedCategory?: CategoryId;
  defaultEmployees?: number;
  defaultCandidates?: number;
}) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">(
    lockedCategory ?? "all"
  );
  const [employees, setEmployees] = useState<number>(defaultEmployees);
  const [candidatesPerMonth, setCandidatesPerMonth] =
    useState<number>(defaultCandidates);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("annual");
  const [query, setQuery] = useState<string>("");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("cheapest");
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  const showCandidatesInput =
    selectedCategory === "all" || selectedCategory === "ats";

  const evaluated = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = tools.filter((tool) => {
      if (
        selectedCategory !== "all" &&
        !tool.categories.includes(selectedCategory)
      ) {
        return false;
      }
      if (priceFilter === "free_only" && !tool.hasFreePlan) {
        return false;
      }
      if (q) {
        const hay = [
          tool.name,
          tool.vendor,
          tool.summary,
          ...tool.officialHighlights,
          ...tool.plans.map((p) => p.name),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const mapped = filtered.map((tool) => {
      const sim = evaluateToolForSimulation(tool, {
        employees,
        candidatesPerMonth,
        billingCycle,
      });
      const cta = resolveCtaLink(tool.slug, tool.pricingUrl, affiliateConfig);
      return { tool, sim, cta };
    });

    const afterPriceFilter =
      priceFilter === "public_only"
        ? mapped.filter((item) => !item.sim.selected.isQuote)
        : mapped;

    if (sortMode === "cheapest") {
      return [...afterPriceFilter].sort((a, b) => {
        const aVal = a.sim.selected.monthlyDisplay ?? Number.POSITIVE_INFINITY;
        const bVal = b.sim.selected.monthlyDisplay ?? Number.POSITIVE_INFINITY;
        if (aVal !== bVal) return aVal - bVal;
        return a.tool.name.localeCompare(b.tool.name, "ja");
      });
    }

    return afterPriceFilter;
  }, [
    tools,
    selectedCategory,
    employees,
    candidatesPerMonth,
    billingCycle,
    query,
    priceFilter,
    sortMode,
    affiliateConfig,
  ]);

  const publicCount = evaluated.filter((e) => !e.sim.selected.isQuote).length;
  const lowestItem = evaluated.find(
    (e) => !e.sim.selected.isQuote && e.sim.selected.monthlyDisplay != null
  );

  // Pick up to 2 non-consecutive highlight tools for distributed PR cards (strictly verified official highlights)
  const distributedHighlights = useMemo(() => {
    const candidates = evaluated.filter(
      (item) =>
        item.tool.hasFreePlan ||
        item.tool.slug === "mf-cloud-payroll" ||
        item.tool.slug === "mf-cloud-social-insurance" ||
        item.tool.slug === "yayoi-kyuyo-next" ||
        item.tool.slug === "freee-hr"
    );
    return candidates.slice(0, 2);
  }, [evaluated]);

  return (
    <section
      id="simulator"
      aria-label="採用・人事ツール料金シミュレーター"
      className="space-y-6"
    >
      {/* Control Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal
              className="h-5 w-5 text-teal-700"
              aria-hidden="true"
            />
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
              条件を入力して月額・年額を即試算
            </h2>
          </div>

          {/* Billing cycle toggle */}
          <div
            role="group"
            aria-label="支払サイクル"
            className="inline-flex rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className={`min-h-[38px] rounded-lg px-3.5 text-xs font-bold transition ${
                billingCycle === "annual"
                  ? "bg-white text-teal-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              年払い（お得）
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`min-h-[38px] rounded-lg px-3.5 text-xs font-bold transition ${
                billingCycle === "monthly"
                  ? "bg-white text-teal-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              月払い
            </button>
          </div>
        </div>

        {/* Category tabs (when not locked) */}
        {!lockedCategory && (
          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="対象領域">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                selectedCategory === "all"
                  ? "bg-teal-700 text-white shadow-xs"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              全領域（{tools.length}）
            </button>
            {categories.map((cat) => {
              const cnt = tools.filter((t) => t.categories.includes(cat.id)).length;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                    active
                      ? "bg-teal-700 text-white shadow-xs"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {cat.shortName}（{cnt}）
                </button>
              );
            })}
          </div>
        )}

        {/* Sliders & numeric inputs */}
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {/* Employees */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sim-employees"
                className="flex items-center gap-1.5 text-sm font-bold text-slate-800"
              >
                <Users className="h-4 w-4 text-teal-700" aria-hidden="true" />
                従業員数（対象ID数）
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="sim-employees"
                  type="number"
                  min={1}
                  max={10000}
                  value={employees}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isNaN(v)) {
                      setEmployees(Math.max(1, Math.min(10000, Math.floor(v))));
                    }
                  }}
                  className="tabular-nums w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-right text-sm font-extrabold text-slate-900 focus:border-teal-600 focus:outline-none"
                />
                <span className="text-xs font-semibold text-slate-600">名</span>
              </div>
            </div>

            <input
              type="range"
              aria-label="従業員数スライダー"
              min={1}
              max={500}
              value={Math.min(employees, 500)}
              onChange={(e) => setEmployees(Number(e.target.value))}
              className="mt-3 h-2 w-full cursor-pointer accent-teal-700"
            />

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {EMPLOYEE_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setEmployees(n)}
                  className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold transition ${
                    employees === n
                      ? "bg-teal-700 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-teal-500"
                  }`}
                >
                  {n}名
                </button>
              ))}
            </div>
          </div>

          {/* Monthly Candidates (for ATS / All) */}
          {showCandidatesInput && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sim-candidates"
                  className="flex items-center gap-1.5 text-sm font-bold text-slate-800"
                >
                  <UserPlus
                    className="h-4 w-4 text-teal-700"
                    aria-hidden="true"
                  />
                  月間新規候補者数（ATS用）
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="sim-candidates"
                    type="number"
                    min={1}
                    max={5000}
                    value={candidatesPerMonth}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (!Number.isNaN(v)) {
                        setCandidatesPerMonth(
                          Math.max(1, Math.min(5000, Math.floor(v)))
                        );
                      }
                    }}
                    className="tabular-nums w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-right text-sm font-extrabold text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                  <span className="text-xs font-semibold text-slate-600">
                    名/月
                  </span>
                </div>
              </div>

              <input
                type="range"
                aria-label="月間新規候補者数スライダー"
                min={1}
                max={500}
                value={Math.min(candidatesPerMonth, 500)}
                onChange={(e) => setCandidatesPerMonth(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer accent-teal-700"
              />

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {CANDIDATE_PRESETS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCandidatesPerMonth(n)}
                    className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold transition ${
                      candidatesPerMonth === n
                        ? "bg-teal-700 text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:border-teal-500"
                    }`}
                  >
                    {n}名
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Search, filters & sort */}
        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ツール名・特徴で絞り込み（例: ジョブカン / 無料 / 弥生）"
              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap gap-1.5">
              {(
                [
                  ["all", "要見積もり含む"],
                  ["public_only", "料金公開のみ"],
                  ["free_only", "無料プランあり"],
                ] as [PriceFilter, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPriceFilter(key)}
                  className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold transition ${
                    priceFilter === key
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <select
              aria-label="並び替え"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 focus:border-teal-600 focus:outline-none"
            >
              <option value="cheapest">月額安い順</option>
              <option value="default">標準順</option>
            </select>
          </div>
        </div>
      </div>

      {/* Live Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200/80 bg-teal-50/70 px-4 py-3 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-800">
          <span className="font-bold">
            該当 {evaluated.length} サービス
          </span>
          <span className="text-slate-600">
            （料金試算可能 {publicCount} / 要見積もり{" "}
            {evaluated.length - publicCount}）
          </span>
        </div>
        {lowestItem && lowestItem.sim.selected.monthlyDisplay != null && (
          <div className="font-semibold text-teal-900">
            条件内の最安目安：
            <span className="ml-1 font-extrabold tabular-nums">
              {lowestItem.tool.name}{" "}
              {lowestItem.sim.selected.monthlyDisplay === 0
                ? "¥0/月（無料枠）"
                : `${formatYen(lowestItem.sim.selected.monthlyDisplay)}/月`}
            </span>
          </div>
        )}
      </div>

      {/* Comparison Cards (mobile-first zero horizontal overflow) */}
      {evaluated.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          条件に一致するサービスが見つかりませんでした。検索語やフィルタを変更してお試しください。
        </div>
      ) : (
        <div className="space-y-4">
          {evaluated.map(({ tool, sim, cta }, index) => {
            const c = sim.selected;
            const isExpanded = expandedSlug === tool.slug;
            const stale = isStaleDate(tool.checkedAt);

            // Non-consecutive distributed PR cards: after index 2 and index 6
            const prCardAfter =
              index === 2 && distributedHighlights[0]
                ? distributedHighlights[0]
                : index === 6 && distributedHighlights[1]
                  ? distributedHighlights[1]
                  : null;

            return (
              <React.Fragment key={tool.slug}>
                <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-teal-300 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    {/* Left: Tool identity & notes */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {tool.categories.map((catId) => (
                          <span
                            key={catId}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700"
                          >
                            {CATEGORY_LABELS[catId]}
                          </span>
                        ))}
                        {tool.hasFreePlan && (
                          <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                            無料プランあり
                          </span>
                        )}
                        {tool.initialFee && (
                          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                            初期登録料 {formatYen(tool.initialFee.amount)}
                            {tool.initialFee.tax === "included" ? "税込" : "税抜"}
                          </span>
                        )}
                        {stale && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            情報が古い可能性があります
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                        <h3 className="text-lg font-extrabold text-slate-900">
                          <Link
                            href={`/tools/${tool.slug}/`}
                            className="hover:text-teal-700 hover:underline"
                          >
                            {tool.name}
                          </Link>
                        </h3>
                        <span className="text-xs text-slate-500">
                          {tool.vendor}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {tool.summary}
                      </p>

                      {/* Formula & official highlights */}
                      <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-700">
                        <p className="font-bold text-slate-800">
                          適用プラン：{c.planName}
                        </p>
                        <p className="mt-0.5 text-slate-600">{c.formulaNote}</p>
                        {c.billingFallbackNote && (
                          <p className="mt-1 text-[11px] text-amber-800">
                            ※ {c.billingFallbackNote}
                          </p>
                        )}
                      </div>

                      {tool.officialHighlights.length > 0 && (
                        <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-700">
                          {tool.officialHighlights.slice(0, 3).map((hl) => (
                            <li
                              key={hl}
                              className="inline-flex items-center gap-1"
                            >
                              <CheckCircle2
                                className="h-3.5 w-3.5 shrink-0 text-teal-600"
                                aria-hidden="true"
                              />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {tool.officialNotes.length > 0 && (
                        <div className="mt-2.5 space-y-1 text-[11px] leading-relaxed text-slate-500">
                          {tool.officialNotes.slice(0, 2).map((note) => (
                            <p key={note} className="flex items-start gap-1">
                              <AlertCircle
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                              <span>{note}</span>
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Right: Price box & CTA */}
                    <div className="flex w-full shrink-0 flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 lg:w-72">
                      <div>
                        {c.isQuote ? (
                          <div>
                            <span className="inline-block rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-extrabold text-slate-800">
                              要見積もり
                            </span>
                            <p className="mt-2 text-xs font-semibold leading-relaxed text-slate-700">
                              {c.quoteText}
                            </p>
                          </div>
                        ) : (
                          <div>
                            <p className="text-[11px] font-semibold text-slate-500">
                              月額目安（{c.taxLabel}）
                            </p>
                            <p className="tabular-nums mt-0.5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                              {formatYen(c.monthlyDisplay ?? 0)}
                              <span className="ml-1 text-xs font-bold text-slate-500">
                                /月
                              </span>
                            </p>
                            <div className="mt-1 space-y-0.5 text-xs text-slate-600 tabular-nums">
                              {c.tax === "excluded" && c.monthlyRaw != null && c.monthlyRaw > 0 && (
                                <p>公式税抜：{formatYen(c.monthlyRaw)}/月</p>
                              )}
                              {c.annualDisplay != null && (
                                <p>
                                  年額換算：{formatYen(c.annualDisplay)}/年
                                  {c.tax === "excluded" && c.annualRaw != null && c.annualRaw > 0
                                    ? `（税抜 ${formatYen(c.annualRaw)}）`
                                    : ""}
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {tool.hasFreePlan &&
                          sim.cheapestEligible?.isFree &&
                          !c.isFree && (
                            <p className="mt-2 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800">
                              ※ この条件は「{sim.cheapestEligible.planName}（¥0）」の対象範囲内です
                            </p>
                          )}

                        <p className="mt-2 text-[11px] text-slate-400">
                          公式確認日：{tool.checkedAt}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <AffiliateCta
                          cta={cta}
                          officialPricingUrl={tool.pricingUrl}
                          toolName={tool.name}
                        />
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSlug(isExpanded ? null : tool.slug)
                            }
                            className="inline-flex min-h-[38px] items-center gap-1 text-xs font-semibold text-slate-600 hover:text-teal-800"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="h-4 w-4" aria-hidden="true" />
                                全プランを閉じる
                              </>
                            ) : (
                              <>
                                <ChevronDown className="h-4 w-4" aria-hidden="true" />
                                全{tool.plans.length}プランを比較
                              </>
                            )}
                          </button>
                          <Link
                            href={`/tools/${tool.slug}/`}
                            className="inline-flex min-h-[38px] items-center gap-1 text-xs font-bold text-teal-700 hover:underline"
                          >
                            詳細ページ
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expandable all-plans breakdown */}
                  {isExpanded && (
                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <p className="mb-2.5 text-xs font-bold text-slate-700">
                        {tool.name} の全プラン試算（従業員{employees}名
                        {showCandidatesInput ? ` / 月間候補者${candidatesPerMonth}名` : ""}）
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {sim.allPlans.map((pc) => (
                          <div
                            key={pc.planId}
                            className={`rounded-xl border p-3 text-xs ${
                              pc.planId === c.planId
                                ? "border-teal-500 bg-teal-50/40"
                                : "border-slate-200 bg-slate-50/50"
                            }`}
                          >
                            <p className="font-bold text-slate-900">
                              {pc.planName}
                            </p>
                            <p className="tabular-nums mt-1 text-base font-extrabold text-slate-900">
                              {pc.isQuote
                                ? "要見積もり"
                                : `${formatYen(pc.monthlyDisplay ?? 0)}/月`}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-600">
                              {pc.isQuote ? pc.quoteText : pc.formulaNote}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>

                {prCardAfter && (
                  <DistributedPrCard
                    tool={prCardAfter.tool}
                    cta={prCardAfter.cta}
                    badgeText={
                      prCardAfter.tool.hasFreePlan
                        ? "無料プランあり・公式確認済み"
                        : "公式料金の注目ポイント"
                    }
                    headline={
                      prCardAfter.tool.officialHighlights[0] ??
                      "公式料金プランをチェック"
                    }
                    description={prCardAfter.tool.summary}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </section>
  );
}
