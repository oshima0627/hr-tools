import type { BillingCycle, Plan, TaxType, Tool } from "./schema";

export const TAX_RATE = 0.1;

export interface SimulationInput {
  employees: number;
  candidatesPerMonth: number;
  billingCycle: BillingCycle;
}

export interface CalculatedCost {
  planId: string;
  planName: string;
  isQuote: boolean;
  isFree: boolean;
  /** 画面主表示用の月額（税抜公式額は1.1倍の税込、税込・税区分未記載は公式額のまま）。要見積もりは null */
  monthlyDisplay: number | null;
  /** 画面主表示用の年額。要見積もりは null */
  annualDisplay: number | null;
  /** 公式表記そのままの月額（税抜なら税抜額）。要見積もりは null */
  monthlyRaw: number | null;
  /** 公式表記そのままの年額。要見積もりは null */
  annualRaw: number | null;
  tax: TaxType;
  taxLabel: string;
  /** 要見積もり・下限のみ公開時の表示文字列 */
  quoteText: string | null;
  /** 計算根拠（1行説明） */
  formulaNote: string;
  /** 年払いのみ公開などの補足 */
  billingFallbackNote: string | null;
  /** 人数上限超過などで要見積もりになったか */
  exceedsLimit: boolean;
}

export function applyTaxForDisplay(rawAmount: number, tax: TaxType): number {
  if (tax === "excluded") {
    return Math.round(rawAmount * (1 + TAX_RATE));
  }
  return Math.round(rawAmount);
}

export function getTaxLabel(tax: TaxType): string {
  switch (tax) {
    case "excluded":
      return "税込換算（公式は税抜表記）";
    case "included":
      return "税込（公式税込表記）";
    case "not_stated":
      return "公式ページに税区分記載なし";
  }
}

export function formatYen(amount: number): string {
  return `¥${Math.round(amount).toLocaleString("ja-JP")}`;
}

export function isStaleDate(checkedAt: string, now: Date = new Date()): boolean {
  const checked = new Date(`${checkedAt}T00:00:00+09:00`);
  if (Number.isNaN(checked.getTime())) return false;
  const diffDays = (now.getTime() - checked.getTime()) / (1000 * 60 * 60 * 24);
  return Math.floor(diffDays) > 90;
}

export function calculatePlanCost(
  plan: Plan,
  input: SimulationInput
): CalculatedCost {
  const employees = Math.max(1, Math.floor(input.employees));
  const candidates = Math.max(1, Math.floor(input.candidatesPerMonth));
  const isAnnual = input.billingCycle === "annual";
  const taxLabel = getTaxLabel(plan.tax);

  if (plan.model === "free") {
    const unit = plan.countUnit ?? "employees";
    const count =
      unit === "candidates_month"
        ? candidates
        : unit === "candidates_year"
          ? candidates * 12
          : employees;
    const exceeds = plan.maxCount != null && count > plan.maxCount;
    if (exceeds) {
      const unitJa =
        unit === "candidates_month"
          ? `月間候補者${plan.maxCount}名`
          : unit === "candidates_year"
            ? `年間応募${plan.maxCount}名`
            : `従業員${plan.maxCount}名`;
      return {
        planId: plan.id,
        planName: plan.name,
        isQuote: true,
        isFree: false,
        monthlyDisplay: null,
        annualDisplay: null,
        monthlyRaw: null,
        annualRaw: null,
        tax: plan.tax,
        taxLabel,
        quoteText: `無料枠（${unitJa}まで）超過のため上位プラン対象`,
        formulaNote: `無料プランの上限（${unitJa}）を超えています`,
        billingFallbackNote: null,
        exceedsLimit: true,
      };
    }
    return {
      planId: plan.id,
      planName: plan.name,
      isQuote: false,
      isFree: true,
      monthlyDisplay: 0,
      annualDisplay: 0,
      monthlyRaw: 0,
      annualRaw: 0,
      tax: plan.tax,
      taxLabel: "無料プラン",
      quoteText: null,
      formulaNote:
        plan.maxCount != null
          ? `上限（${plan.maxCount}名）以内のため無料`
          : "無料プラン",
      billingFallbackNote: null,
      exceedsLimit: false,
    };
  }

  if (plan.model === "quote") {
    let quoteText = "要見積もり";
    if (plan.fromMonthly != null) {
      const fromTax = plan.fromTax ?? plan.tax;
      const suffix = plan.fromUnit === "user" ? "/名〜" : "/月〜";
      if (fromTax === "excluded") {
        const inc = applyTaxForDisplay(plan.fromMonthly, "excluded");
        quoteText = `要見積もり（公式目安: 税込${formatYen(inc)}${suffix} / 税抜${formatYen(plan.fromMonthly)}${suffix}）`;
      } else if (fromTax === "included") {
        quoteText = `要見積もり（公式目安: 税込${formatYen(plan.fromMonthly)}${suffix}）`;
      } else {
        quoteText = `要見積もり（公式目安: ${formatYen(plan.fromMonthly)}${suffix}・税区分記載なし）`;
      }
    }
    return {
      planId: plan.id,
      planName: plan.name,
      isQuote: true,
      isFree: false,
      monthlyDisplay: null,
      annualDisplay: null,
      monthlyRaw: null,
      annualRaw: null,
      tax: plan.tax,
      taxLabel,
      quoteText,
      formulaNote: plan.quoteReason,
      billingFallbackNote: null,
      exceedsLimit: false,
    };
  }

  if (plan.model === "per_user") {
    const useAnnual = isAnnual || Boolean(plan.onlyAnnual);
    const unit =
      useAnnual && plan.unitPriceAnnualMonthly != null
        ? plan.unitPriceAnnualMonthly
        : plan.unitPriceMonthly;
    const billedUsers = Math.max(employees, plan.minUsers ?? 1);
    const monthlyRaw = unit * billedUsers;
    const annualRaw = monthlyRaw * 12;
    return {
      planId: plan.id,
      planName: plan.name,
      isQuote: false,
      isFree: false,
      monthlyDisplay: applyTaxForDisplay(monthlyRaw, plan.tax),
      annualDisplay: applyTaxForDisplay(annualRaw, plan.tax),
      monthlyRaw,
      annualRaw,
      tax: plan.tax,
      taxLabel,
      quoteText: null,
      formulaNote: `${formatYen(unit)}/名 × ${billedUsers}名`,
      billingFallbackNote:
        !isAnnual && plan.onlyAnnual
          ? "公式料金表は年払い単価のみ公開のため年払い基準で試算"
          : null,
      exceedsLimit: false,
    };
  }

  if (plan.model === "per_user_with_minimum") {
    const useAnnual = isAnnual || Boolean(plan.onlyAnnual);
    const unit =
      useAnnual && plan.unitPriceAnnualMonthly != null
        ? plan.unitPriceAnnualMonthly
        : plan.unitPriceMonthly;
    const minM =
      useAnnual && plan.minAnnualMonthly != null
        ? plan.minAnnualMonthly
        : plan.minMonthly;
    const rawCalc = unit * employees;
    const monthlyRaw = Math.max(minM, rawCalc);
    const annualRaw = monthlyRaw * 12;
    const hitMin = rawCalc < minM;
    return {
      planId: plan.id,
      planName: plan.name,
      isQuote: false,
      isFree: false,
      monthlyDisplay: applyTaxForDisplay(monthlyRaw, plan.tax),
      annualDisplay: applyTaxForDisplay(annualRaw, plan.tax),
      monthlyRaw,
      annualRaw,
      tax: plan.tax,
      taxLabel,
      quoteText: null,
      formulaNote: hitMin
        ? `最低利用料金 ${formatYen(minM)}/月を適用（単価 ${formatYen(unit)}/名 × ${employees}名）`
        : `${formatYen(unit)}/名 × ${employees}名`,
      billingFallbackNote:
        !isAnnual && plan.onlyAnnual
          ? "公式比較表は年払い料金のみ公開のため年払い基準で試算"
          : null,
      exceedsLimit: false,
    };
  }

  if (plan.model === "base_plus_extra_users") {
    if (plan.maxUsers != null && employees > plan.maxUsers) {
      return {
        planId: plan.id,
        planName: plan.name,
        isQuote: true,
        isFree: false,
        monthlyDisplay: null,
        annualDisplay: null,
        monthlyRaw: null,
        annualRaw: null,
        tax: plan.tax,
        taxLabel,
        quoteText: `対象人数上限（${plan.maxUsers}名）超過のため上位プラン・要見積もり`,
        formulaNote: `本プランの対象上限（${plan.maxUsers}名）を超過`,
        billingFallbackNote: null,
        exceedsLimit: true,
      };
    }
    const useAnnual =
      isAnnual || Boolean(plan.onlyAnnual) || plan.baseMonthly == null;
    const base = useAnnual ? plan.baseAnnualMonthly : (plan.baseMonthly ?? plan.baseAnnualMonthly);
    const extraUsers = Math.max(0, employees - plan.includedUsers);
    const extraCost = extraUsers * plan.extraUserPrice;
    const monthlyRaw = base + extraCost;
    const annualBase =
      useAnnual && plan.baseAnnualTotal != null
        ? plan.baseAnnualTotal
        : base * 12;
    const annualRaw = annualBase + extraCost * 12;
    const extraPart =
      extraUsers > 0
        ? ` ＋ 超過${extraUsers}名 × ${formatYen(plan.extraUserPrice)}`
        : `（${plan.includedUsers}名まで基本料金内）`;
    return {
      planId: plan.id,
      planName: plan.name,
      isQuote: false,
      isFree: false,
      monthlyDisplay: applyTaxForDisplay(monthlyRaw, plan.tax),
      annualDisplay: applyTaxForDisplay(annualRaw, plan.tax),
      monthlyRaw,
      annualRaw,
      tax: plan.tax,
      taxLabel,
      quoteText: null,
      formulaNote: `基本 ${formatYen(base)}/月${extraPart}${plan.extraLabel ? `（${plan.extraLabel}）` : ""}`,
      billingFallbackNote:
        !isAnnual && (plan.onlyAnnual || plan.baseMonthly == null)
          ? "月払い単価未公開のため年払い基準で試算"
          : null,
      exceedsLimit: false,
    };
  }

  if (plan.model === "flat") {
    const unit = plan.countUnit ?? "employees";
    const count = unit === "candidates_month" ? candidates : employees;
    if (plan.maxCount != null && count > plan.maxCount) {
      return {
        planId: plan.id,
        planName: plan.name,
        isQuote: true,
        isFree: false,
        monthlyDisplay: null,
        annualDisplay: null,
        monthlyRaw: null,
        annualRaw: null,
        tax: plan.tax,
        taxLabel,
        quoteText: `上限（${plan.maxCount}名）超過のため上位プラン対象`,
        formulaNote: `上限（${plan.maxCount}名）を超過`,
        billingFallbackNote: null,
        exceedsLimit: true,
      };
    }
    const monthlyRaw =
      isAnnual && plan.annualMonthly != null
        ? plan.annualMonthly
        : plan.monthly;
    const annualRaw =
      isAnnual && plan.annualTotal != null ? plan.annualTotal : monthlyRaw * 12;
    return {
      planId: plan.id,
      planName: plan.name,
      isQuote: false,
      isFree: monthlyRaw === 0,
      monthlyDisplay: applyTaxForDisplay(monthlyRaw, plan.tax),
      annualDisplay: applyTaxForDisplay(annualRaw, plan.tax),
      monthlyRaw,
      annualRaw,
      tax: plan.tax,
      taxLabel,
      quoteText: null,
      formulaNote:
        plan.maxCount != null
          ? `定額 ${formatYen(monthlyRaw)}/月（${plan.maxCount}名まで）`
          : `定額 ${formatYen(monthlyRaw)}/月`,
      billingFallbackNote: null,
      exceedsLimit: false,
    };
  }

  // tiered_flat
  const count = plan.countUnit === "candidates_month" ? candidates : employees;
  const tier = plan.tiers.find(
    (t) => count >= t.min && (t.max === null || count <= t.max)
  );
  if (!tier || tier.quote) {
    return {
      planId: plan.id,
      planName: plan.name,
      isQuote: true,
      isFree: false,
      monthlyDisplay: null,
      annualDisplay: null,
      monthlyRaw: null,
      annualRaw: null,
      tax: plan.tax,
      taxLabel,
      quoteText: tier?.label
        ? `要見積もり（${tier.label}）`
        : "対象規模は要見積もり",
      formulaNote: tier?.label ?? "上限規模超過のため要見積もり",
      billingFallbackNote: null,
      exceedsLimit: true,
    };
  }
  const monthlyRaw =
    tier.flatMonthly != null
      ? tier.flatMonthly
      : (tier.perUserMonthly ?? 0) * count;
  const annualRaw = monthlyRaw * 12;
  const unitLabel = plan.countUnit === "candidates_month" ? "候補者" : "従業員";
  const formulaNote =
    tier.flatMonthly != null
      ? `${tier.label ?? `${unitLabel}${count}名帯`}：定額 ${formatYen(tier.flatMonthly)}/月`
      : `${tier.label ?? `${unitLabel}${count}名帯`}：${tier.perUserMonthly}円/名 × ${count}名`;

  return {
    planId: plan.id,
    planName: plan.name,
    isQuote: false,
    isFree: monthlyRaw === 0,
    monthlyDisplay: applyTaxForDisplay(monthlyRaw, plan.tax),
    annualDisplay: applyTaxForDisplay(annualRaw, plan.tax),
    monthlyRaw,
    annualRaw,
    tax: plan.tax,
    taxLabel,
    quoteText: null,
    formulaNote,
    billingFallbackNote: null,
    exceedsLimit: false,
  };
}

/**
 * シミュレーター一覧表示用に、入力条件に最も適した代表プランを選定して計算する。
 * - 無料枠内の場合は無料プランも比較しつつ、まず入力人数で適用可能な非quoteプランの中で
 *   defaultPlanId を優先し、上限超過なら適用可能な最安プランへ自動切替。
 * - すべて quote（または上限超過）の場合は defaultPlanId（または最初の quote プラン）を返す。
 */
export function evaluateToolForSimulation(
  tool: Tool,
  input: SimulationInput
): {
  selected: CalculatedCost;
  allPlans: CalculatedCost[];
  cheapestEligible: CalculatedCost | null;
} {
  const allPlans = tool.plans.map((p) => calculatePlanCost(p, input));
  const eligible = allPlans.filter((c) => !c.isQuote && c.monthlyDisplay != null);

  const cheapestEligible =
    eligible.length > 0
      ? [...eligible].sort(
          (a, b) => (a.monthlyDisplay ?? Infinity) - (b.monthlyDisplay ?? Infinity)
        )[0]
      : null;

  const defaultResult =
    allPlans.find((c) => c.planId === tool.defaultPlanId) ?? allPlans[0];

  // If the default plan is eligible and not exceeding limit, prefer it — unless a free plan covers this exact scale AND tool is ATS/freemium where default is paid?
  // Actually for MoneyForward (ひとり法人/スモール/ビジネス), automatic tier matching by cheapest eligible paid plan gives the most intuitive result!
  let selected: CalculatedCost;
  if (defaultResult && !defaultResult.isQuote) {
    // Check if there is a cheaper eligible non-free plan for tiered-plan families like MoneyForward
    const isMfFamily = tool.slug.startsWith("mf-cloud-");
    if (isMfFamily && cheapestEligible) {
      selected = cheapestEligible;
    } else {
      selected = defaultResult;
    }
  } else if (cheapestEligible) {
    selected = cheapestEligible;
  } else {
    selected = defaultResult;
  }

  return { selected, allPlans, cheapestEligible };
}
