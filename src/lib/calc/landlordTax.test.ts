import { describe, it, expect } from "vitest";
import {
  LANDLORD_TAX_YEARS,
  calculateExpenseScenario,
  calculateLandlordTax,
  personalAllowanceFor,
  toSa302StyleSummary,
} from "./landlordTax";

describe("tax year rules", () => {
  it("uses 20/40/45 on property income in 2025/26 and 2026/27", () => {
    for (const y of ["2025/26", "2026/27"] as const) {
      expect(LANDLORD_TAX_YEARS[y].propertyRates).toEqual({ basic: 0.2, higher: 0.4, additional: 0.45 });
      expect(LANDLORD_TAX_YEARS[y].status).toBe("law");
    }
  });

  it("uses 24/44/49 on property income in 2027/28 and marks it announced, not law", () => {
    const r = LANDLORD_TAX_YEARS["2027/28"];
    expect(r.propertyRates).toEqual({ basic: 0.24, higher: 0.44, additional: 0.49 });
    expect(r.status).toBe("announced");
    expect(r.financeCreditRatePublished).toBe(false);
    // Salary and other non-property income keep the ordinary rates.
    expect(r.otherRates.basic).toBe(0.2);
  });
});

describe("personalAllowanceFor", () => {
  it("tapers above £100,000 and is gone at £125,140", () => {
    const rules = LANDLORD_TAX_YEARS["2026/27"];
    expect(personalAllowanceFor(100_000, rules)).toBe(12_570);
    expect(personalAllowanceFor(110_000, rules)).toBe(7_570);
    expect(personalAllowanceFor(125_140, rules)).toBe(0);
  });
});

describe("calculateLandlordTax", () => {
  it("basic-rate landlord: the credit exactly replaces the lost deduction (no extra tax)", () => {
    // gov.uk worked example shape: £52,000 rent, £20,000 finance costs, £9,000 other expenses.
    const r = calculateLandlordTax({
      taxYear: "2026/27",
      otherIncome: 0,
      rentalIncome: 52_000,
      allowableExpenses: 9_000,
      financeCosts: 20_000,
    });
    expect(r.propertyProfit).toBe(43_000);
    expect(r.taxBeforeCredit).toBeCloseTo(6_086, 2); // (43,000 - 12,570) x 20%
    expect(r.financeCostCredit).toBeCloseTo(4_000, 2);
    expect(r.totalTax).toBeCloseTo(2_086, 2);
    expect(r.taxIfFinanceCostsDeductible).toBeCloseTo(2_086, 2);
    expect(r.section24Cost).toBeCloseTo(0, 2);
  });

  it("higher-rate landlord pays 20% of the finance costs extra in 2026/27", () => {
    const r = calculateLandlordTax({
      taxYear: "2026/27",
      otherIncome: 60_000,
      rentalIncome: 20_000,
      allowableExpenses: 3_000,
      financeCosts: 8_000,
    });
    expect(r.propertyProfit).toBe(17_000);
    expect(r.taxableIncome).toBeCloseTo(64_430, 2);
    expect(r.taxOnOtherIncome).toBeCloseTo(11_432, 2);
    expect(r.taxOnPropertyIncome).toBeCloseTo(6_800, 2); // all property profit sits in the 40% band
    expect(r.financeCostCredit).toBeCloseTo(1_600, 2);
    expect(r.totalTax).toBeCloseTo(16_632, 2);
    expect(r.section24Cost).toBeCloseTo(1_600, 2);
    expect(r.taxStatus).toBe("higher-additional-rate");
    expect(r.marginalPropertyRate).toBe(0.4);
  });

  it("taxes the same landlord more in 2027/28 at 44% on property, with the assumed 24% credit", () => {
    const r = calculateLandlordTax({
      taxYear: "2027/28",
      otherIncome: 60_000,
      rentalIncome: 20_000,
      allowableExpenses: 3_000,
      financeCosts: 8_000,
    });
    expect(r.taxOnOtherIncome).toBeCloseTo(11_432, 2); // salary still at 20/40
    expect(r.taxOnPropertyIncome).toBeCloseTo(7_480, 2); // 17,000 x 44%
    expect(r.financeCostCredit).toBeCloseTo(1_920, 2); // 8,000 x 24%
    expect(r.totalTax).toBeCloseTo(16_992, 2);
    expect(r.marginalPropertyRate).toBe(0.44);
  });

  it("lets the credit rate be overridden to 20%", () => {
    const r = calculateLandlordTax({
      taxYear: "2027/28",
      otherIncome: 60_000,
      rentalIncome: 20_000,
      allowableExpenses: 3_000,
      financeCosts: 8_000,
      financeCreditRateOverride: 0.2,
    });
    expect(r.financeCostCredit).toBeCloseTo(1_600, 2);
  });

  it("caps the credit at income above the personal allowance and carries the rest forward", () => {
    const r = calculateLandlordTax({
      taxYear: "2026/27",
      otherIncome: 0,
      rentalIncome: 20_000,
      allowableExpenses: 2_000,
      financeCosts: 16_000, // profit 18,000, taxable 5,430
    });
    expect(r.creditableFinanceCosts).toBeCloseTo(5_430, 2);
    expect(r.financeCostCredit).toBeCloseTo(1_086, 2);
    expect(r.totalTax).toBeCloseTo(0, 2);
    expect(r.financeCostsCarriedForward).toBeCloseTo(10_570, 2);
  });

  it("uses the £1,000 property allowance when there are no expenses or finance costs", () => {
    const r = calculateLandlordTax({
      taxYear: "2026/27",
      otherIncome: 0,
      rentalIncome: 900,
      allowableExpenses: 0,
      financeCosts: 0,
    });
    expect(r.propertyAllowanceUsed).toBe(true);
    expect(r.propertyProfit).toBe(0);
    expect(r.totalTax).toBe(0);
  });

  it("does not use the allowance when finance costs exist", () => {
    const r = calculateLandlordTax({
      taxYear: "2026/27",
      otherIncome: 0,
      rentalIncome: 12_000,
      allowableExpenses: 500,
      financeCosts: 3_000,
    });
    expect(r.propertyAllowanceUsed).toBe(false);
    expect(r.propertyProfit).toBe(11_500);
  });

  it("applies the personal allowance to other income first, then property income", () => {
    const r = calculateLandlordTax({
      taxYear: "2026/27",
      otherIncome: 10_000,
      rentalIncome: 10_000,
      allowableExpenses: 2_000,
      financeCosts: 0,
    });
    // Profit 8,000. PA 12,570: salary uses 10,000, leaving 2,570 against the property income.
    expect(r.taxableIncome).toBeCloseTo(5_430, 2);
    expect(r.taxOnOtherIncome).toBe(0);
    expect(r.taxOnPropertyIncome).toBeCloseTo(5_430 * 0.2, 2);
  });

  it("starts the additional rate at £125,140 of taxable income", () => {
    const r = calculateLandlordTax({
      taxYear: "2026/27",
      otherIncome: 200_000,
      rentalIncome: 11_000,
      allowableExpenses: 1_000,
      financeCosts: 0,
    });
    expect(r.marginalPropertyRate).toBe(0.45);
    expect(r.taxOnPropertyIncome).toBeCloseTo(10_000 * 0.45, 2);
  });

  it("handles blank and negative inputs", () => {
    const r = calculateLandlordTax({
      taxYear: "2025/26",
      otherIncome: NaN,
      rentalIncome: -5,
      allowableExpenses: -1,
      financeCosts: NaN,
    });
    expect(r.totalTax).toBe(0);
    expect(r.propertyProfit).toBe(0);
  });
});

describe("toSa302StyleSummary", () => {
  it("shows profit before finance costs and finance costs in their own line", () => {
    const r = calculateLandlordTax({
      taxYear: "2026/27",
      otherIncome: 30_000,
      rentalIncome: 18_000,
      allowableExpenses: 3_000,
      financeCosts: 6_000,
    });
    const s = toSa302StyleSummary(r);
    expect(s.netPropertyProfit).toBe(15_000);
    expect(s.financeCostsShownSeparately).toBe(6_000);
    expect(s.totalIncomeReceived).toBe(45_000);
  });
});

describe("calculateExpenseScenario", () => {
  const base = {
    taxYear: "2026/27" as const,
    otherIncome: 45_000,
    rentalIncome: 24_000,
    allowableExpenses: 2_000,
    financeCosts: 6_000,
  };

  it("claiming more expenses saves tax at the marginal rate and lowers the profit a lender sees", () => {
    const s = calculateExpenseScenario(base, 2_000, 1_000);
    expect(s.profitReduction).toBe(2_000);
    expect(s.assessedIncomeReduction).toBe(2_000);
    // The extra £2,000 comes off income that is partly in the 40% band, so saving is above 20%.
    expect(s.taxSaved).toBeGreaterThan(2_000 * 0.2 - 0.01);
    expect(s.taxSaved).toBeLessThanOrEqual(2_000 * 0.4 + 0.01);
    expect(s.taxSavedPerPound).toBeGreaterThan(0.2 - 0.001);
  });

  it("flags when the extra claim moves a landlord from higher rate to basic rate", () => {
    // Income 50,570 -> taxable 38,000 (higher rate); claim £2,000 more -> 36,000 (basic rate).
    const s = calculateExpenseScenario(
      { taxYear: "2026/27", otherIncome: 40_000, rentalIncome: 12_570, allowableExpenses: 2_000, financeCosts: 0 },
      2_000,
      1_000
    );
    expect(s.base.taxStatus).toBe("higher-additional-rate");
    expect(s.withExtra.taxStatus).toBe("basic-rate");
    expect(s.statusChanged).toBe(true);
    expect(s.baseCover.requiredIcrPercent).toBe(145);
    expect(s.extraCover.requiredIcrPercent).toBe(125);
  });

  it("returns no coverage figures without a mortgage payment", () => {
    const s = calculateExpenseScenario(base, 500, 0);
    expect(s.baseCover.dscr).toBeNull();
  });

  it("does not change gross rent, so rent coverage of the same payment is the same figure", () => {
    const s = calculateExpenseScenario(base, 1_000, 1_000);
    expect(s.baseCover.dscr?.monthlyRent).toBe(2_000);
    expect(s.extraCover.dscr?.monthlyRent).toBe(2_000);
  });
});
