import test from "node:test";
import assert from "node:assert/strict";
import {
  applyTaxForDisplay,
  calculatePlanCost,
  evaluateToolForSimulation,
  isStaleDate,
} from "../src/lib/engine";
import { getToolBySlug } from "../src/lib/data";
import type { Plan } from "../src/lib/schema";

test("applyTaxForDisplay handles excluded, included, and not_stated accurately", () => {
  assert.equal(applyTaxForDisplay(1000, "excluded"), 1100);
  assert.equal(applyTaxForDisplay(4400, "included"), 4400);
  assert.equal(applyTaxForDisplay(20000, "not_stated"), 20000);
});

test("isStaleDate detects >90 days boundary", () => {
  const ref = new Date("2027-03-23T12:00:00+09:00"); // 90 days after 2026-12-23
  assert.equal(isStaleDate("2026-12-23", ref), false);
  const ref91 = new Date("2027-03-24T12:00:00+09:00"); // 91 days after 2026-12-23
  assert.equal(isStaleDate("2026-12-23", ref91), true);
});

test("ジョブカン採用管理: 無料30名 / LITE 50名 / STANDARD段階制 / 1001名要見積もり", () => {
  const tool = getToolBySlug("jobcan-ats")!;
  const freePlan = tool.plans.find((p) => p.id === "jobcan-ats-free")!;
  const litePlan = tool.plans.find((p) => p.id === "jobcan-ats-lite")!;
  const stdPlan = tool.plans.find((p) => p.id === "jobcan-ats-standard")!;

  assert.equal(
    calculatePlanCost(freePlan, { employees: 10, candidatesPerMonth: 30, billingCycle: "annual" }).monthlyDisplay,
    0
  );
  assert.equal(
    calculatePlanCost(freePlan, { employees: 10, candidatesPerMonth: 31, billingCycle: "annual" }).isQuote,
    true
  );

  const lite50 = calculatePlanCost(litePlan, { employees: 10, candidatesPerMonth: 50, billingCycle: "annual" });
  assert.equal(lite50.monthlyRaw, 8500);
  assert.equal(lite50.monthlyDisplay, 9350);

  const std150 = calculatePlanCost(stdPlan, { employees: 10, candidatesPerMonth: 150, billingCycle: "annual" });
  assert.equal(std150.monthlyRaw, 30000);
  assert.equal(std150.monthlyDisplay, 33000);

  const std300 = calculatePlanCost(stdPlan, { employees: 10, candidatesPerMonth: 300, billingCycle: "annual" });
  assert.equal(std300.monthlyRaw, 70000);
  assert.equal(std300.monthlyDisplay, 77000);

  const std1000 = calculatePlanCost(stdPlan, { employees: 10, candidatesPerMonth: 1000, billingCycle: "annual" });
  assert.equal(std1000.monthlyRaw, 120000);
  assert.equal(std1000.monthlyDisplay, 132000);

  const std1001 = calculatePlanCost(stdPlan, { employees: 10, candidatesPerMonth: 1001, billingCycle: "annual" });
  assert.equal(std1001.isQuote, true);
  assert.equal(std1001.monthlyDisplay, null);
});

test("freee人事労務: 最低月額とID単価の境界値（年払い税抜→税込換算）", () => {
  const tool = getToolBySlug("freee-hr")!;
  const minPlan = tool.plans.find((p) => p.id === "freee-hr-minimum")!;
  const stdPlan = tool.plans.find((p) => p.id === "freee-hr-standard")!;
  const outPlan = tool.plans.find((p) => p.id === "freee-hr-outsource")!;

  // 3名 -> 最低月額2,000円税抜 (2,200円税込)
  const m3 = calculatePlanCost(minPlan, { employees: 3, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(m3.monthlyRaw, 2000);
  assert.equal(m3.monthlyDisplay, 2200);

  // 10名 -> 800 * 10 = 8,000円税抜 (8,800円税込)
  const s10 = calculatePlanCost(stdPlan, { employees: 10, candidatesPerMonth: 10, billingCycle: "monthly" });
  assert.equal(s10.monthlyRaw, 8000);
  assert.equal(s10.monthlyDisplay, 8800);
  assert.ok(s10.billingFallbackNote?.includes("年払い"));

  // アウトソース30名 -> 最低95,000円税抜
  const o30 = calculatePlanCost(outPlan, { employees: 30, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(o30.monthlyRaw, 95000);
  assert.equal(o30.monthlyDisplay, 104500);
});

test("マネーフォワード クラウド（給与・社会保険・人事管理）の規模別自動選定と超過計算", () => {
  const payroll = getToolBySlug("mf-cloud-payroll")!;
  const si = getToolBySlug("mf-cloud-social-insurance")!;
  const emp = getToolBySlug("mf-cloud-employee")!;

  // 1名 -> ひとり法人 2,480円税抜
  const p1 = evaluateToolForSimulation(payroll, { employees: 1, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(p1.selected.planId, "mf-pay-solo");
  assert.equal(p1.selected.monthlyRaw, 2480);
  assert.equal(p1.selected.annualRaw, 29760);

  // 3名 -> スモールビジネス 4,480円税抜
  const p3 = evaluateToolForSimulation(payroll, { employees: 3, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(p3.selected.planId, "mf-pay-small");
  assert.equal(p3.selected.monthlyRaw, 4480);

  // 10名 給与ビジネス -> 6,480 + 5 * 300 = 7,980円税抜 (8,778円税込)
  const p10 = evaluateToolForSimulation(payroll, { employees: 10, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(p10.selected.planId, "mf-pay-business");
  assert.equal(p10.selected.monthlyRaw, 7980);
  assert.equal(p10.selected.monthlyDisplay, 8778);

  // 10名 社会保険ビジネス -> 6,480 + 5 * 100 = 6,980円税抜 (7,678円税込)
  const s10 = evaluateToolForSimulation(si, { employees: 10, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(s10.selected.monthlyRaw, 6980);
  assert.equal(s10.selected.monthlyDisplay, 7678);

  // 20名 人事管理ビジネス -> 6,480 + 10 * 600 = 12,480円税抜
  const e20 = evaluateToolForSimulation(emp, { employees: 20, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(e20.selected.monthlyRaw, 12480);

  // 51名 -> 要見積もり
  const p51 = evaluateToolForSimulation(payroll, { employees: 51, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(p51.selected.isQuote, true);
  assert.equal(p51.selected.monthlyDisplay, null);
});

test("弥生給与 Next: 年契約/月契約とWeb明細超過単価", () => {
  const tool = getToolBySlug("yayoi-kyuyo-next")!;
  const basic = tool.plans.find((p) => p.id === "yayoi-basic")!;

  const a10 = calculatePlanCost(basic, { employees: 10, candidatesPerMonth: 10, billingCycle: "annual" });
  // 4,600 + (10 - 3) * 200 = 6,000円税抜 (6,600円税込)
  assert.equal(a10.monthlyRaw, 6000);
  assert.equal(a10.monthlyDisplay, 6600);

  const m10 = calculatePlanCost(basic, { employees: 10, candidatesPerMonth: 10, billingCycle: "monthly" });
  // 5,520 + (10 - 3) * 200 = 6,920円税抜 (7,612円税込)
  assert.equal(m10.monthlyRaw, 6920);
  assert.equal(m10.monthlyDisplay, 7612);
});

test("オフィスステーション（労務・給与明細）: 公式税込のため1.1倍せず段階単価を正確に計算", () => {
  const roumu = getToolBySlug("officestation-roumu")!;
  const r5 = calculatePlanCost(roumu.plans[0], { employees: 5, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(r5.monthlyDisplay, 4400);
  const r20 = calculatePlanCost(roumu.plans[0], { employees: 20, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(r20.monthlyDisplay, 8800);

  const meisai = getToolBySlug("officestation-kyuyomeisai")!;
  assert.equal(calculatePlanCost(meisai.plans[0], { employees: 20, candidatesPerMonth: 10, billingCycle: "annual" }).monthlyDisplay, 1100);
  assert.equal(calculatePlanCost(meisai.plans[0], { employees: 100, candidatesPerMonth: 10, billingCycle: "annual" }).monthlyDisplay, 5500);
  assert.equal(calculatePlanCost(meisai.plans[0], { employees: 500, candidatesPerMonth: 10, billingCycle: "annual" }).monthlyDisplay, 22000);
  assert.equal(calculatePlanCost(meisai.plans[0], { employees: 700, candidatesPerMonth: 10, billingCycle: "annual" }).monthlyDisplay, 26950);
  assert.equal(calculatePlanCost(meisai.plans[0], { employees: 1000, candidatesPerMonth: 10, billingCycle: "annual" }).monthlyDisplay, 33000);
  assert.equal(calculatePlanCost(meisai.plans[0], { employees: 5001, candidatesPerMonth: 10, billingCycle: "annual" }).isQuote, true);
});

test("要見積もりプランは推測月額を作らず、公式下限のみを税区分に従って注記する", () => {
  const jinjer = getToolBySlug("jinjer")!;
  const jc = calculatePlanCost(jinjer.plans[0], { employees: 50, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(jc.isQuote, true);
  assert.equal(jc.monthlyDisplay, null);
  assert.ok(jc.quoteText?.includes("税込¥330/名〜"));
  assert.ok(jc.quoteText?.includes("税抜¥300/名〜"));

  const kanrikun = getToolBySlug("kanrikun")!;
  const kc = calculatePlanCost(kanrikun.plans[0], { employees: 50, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(kc.isQuote, true);
  assert.equal(kc.monthlyDisplay, null);
  assert.ok(kc.quoteText?.includes("¥20,000/月〜"));
  assert.ok(kc.quoteText?.includes("税区分記載なし"));
});

test("per_user model calculates correctly with minUsers", () => {
  const syntheticPlan: Plan = {
    id: "syn-per-user",
    name: "合成テスト",
    model: "per_user",
    unitPriceMonthly: 500,
    minUsers: 5,
    tax: "excluded",
    pricingUrl: "https://example.org/pricing",
    checkedAt: "2026-12-23",
    notes: [],
  };
  const res = calculatePlanCost(syntheticPlan, { employees: 2, candidatesPerMonth: 10, billingCycle: "annual" });
  assert.equal(res.monthlyRaw, 2500);
  assert.equal(res.monthlyDisplay, 2750);
});
