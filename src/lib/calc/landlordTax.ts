/**
 * Landlord (individual, UK residential) property income tax maths, including the Section 24
 * finance-cost tax reduction, plus an "SA302-style" view of the same figures and a scenario that
 * shows what claiming extra allowable expenses does to tax AND to the profit a lender would see.
 *
 * Scope: England, Wales and Northern Ireland rates, an individual landlord (not a company),
 * one combined UK property business. Not covered: Scottish rates, partnerships and trusts,
 * savings and dividend income, Rent a Room, capital allowances, losses brought forward, pension
 * or Gift Aid band extensions, student loans, Class 4 NI. Estimates only, not tax advice.
 *
 * Rates are from gov.uk (checked 23 Dec 2026):
 * - 2025/26 and 2026/27: property income is taxed at 20/40/45%.
 * - 2027/28: the property basic, higher and additional rates are 24/44/49% (Budget 2026 policy paper
 *   "Income Tax: changes to tax rates for property and savings income", 29 Oct 2026). To be legislated
 *   in Finance Bill 2026-27, so this is ANNOUNCED, NOT YET LAW.
 * - The Section 24 credit is 20% of the lower of finance costs, property profit and income above the
 *   personal allowance. gov.uk has not published the credit rate for 2027/28. We assume it follows the
 *   property basic rate (24%) and say so on the page. The caller can override it.
 */

import { calculateDscr, STANDARD_ICR_PERCENT_BY_TAX_STATUS, type DscrResult, type LandlordTaxStatus } from "./dscr";

export type LandlordTaxYear = "2025/26" | "2026/27" | "2027/28";

export interface RateSet {
  basic: number;
  higher: number;
  additional: number;
}

export interface LandlordTaxYearRules {
  year: LandlordTaxYear;
  /** "law" = in force; "announced" = announced but not yet legislated. */
  status: "law" | "announced";
  personalAllowance: number;
  /** Width of the basic-rate band, in taxable income (after the personal allowance). */
  basicBand: number;
  /** Taxable income above which the additional rate applies. */
  additionalRateThreshold: number;
  /** Rates for non-property income (e.g. salary). */
  otherRates: RateSet;
  /** Rates for property income. */
  propertyRates: RateSet;
  /** Default Section 24 credit rate. */
  financeCreditRate: number;
  /** False when we are assuming the credit rate rather than quoting a published one. */
  financeCreditRatePublished: boolean;
}

export const PROPERTY_ALLOWANCE = 1_000;
export const PA_TAPER_START = 100_000;

const FROZEN = {
  personalAllowance: 12_570,
  basicBand: 37_700,
  additionalRateThreshold: 125_140,
} as const;

const ORDINARY: RateSet = { basic: 0.2, higher: 0.4, additional: 0.45 };

export const LANDLORD_TAX_YEARS: Record<LandlordTaxYear, LandlordTaxYearRules> = {
  "2025/26": {
    year: "2025/26",
    status: "law",
    ...FROZEN,
    otherRates: ORDINARY,
    propertyRates: ORDINARY,
    financeCreditRate: 0.2,
    financeCreditRatePublished: true,
  },
  "2026/27": {
    year: "2026/27",
    status: "law",
    ...FROZEN,
    otherRates: ORDINARY,
    propertyRates: ORDINARY,
    financeCreditRate: 0.2,
    financeCreditRatePublished: true,
  },
  "2027/28": {
    year: "2027/28",
    status: "announced",
    ...FROZEN,
    otherRates: ORDINARY,
    propertyRates: { basic: 0.24, higher: 0.44, additional: 0.49 },
    financeCreditRate: 0.24,
    financeCreditRatePublished: false,
  },
};

export const LANDLORD_TAX_YEAR_OPTIONS: LandlordTaxYear[] = ["2025/26", "2026/27", "2027/28"];

export interface LandlordTaxInput {
  taxYear: LandlordTaxYear;
  /** Non-property income that uses up the personal allowance and bands first (salary, self-employed profit). */
  otherIncome: number;
  /** Gross rent received in the tax year. */
  rentalIncome: number;
  /** Allowable expenses claimed, NOT including finance costs. */
  allowableExpenses: number;
  /** Mortgage interest and other residential finance costs (arrangement and broker fees, loan interest). */
  financeCosts: number;
  /** Finance costs not relieved in earlier years. */
  financeCostsBroughtForward?: number;
  /** Override the Section 24 credit rate (a fraction, 0.2 = 20%). */
  financeCreditRateOverride?: number;
}

export interface LandlordTaxResult {
  rules: LandlordTaxYearRules;
  financeCreditRateUsed: number;
  rentalIncome: number;
  expensesClaimed: number;
  /** True when the £1,000 property allowance replaced actual expenses. */
  propertyAllowanceUsed: boolean;
  /** Rent less expenses (or allowance), before finance costs. This is the property profit on the tax return. */
  propertyProfit: number;
  propertyLoss: number;
  financeCosts: number;
  otherIncome: number;
  totalIncome: number;
  personalAllowance: number;
  taxableIncome: number;
  taxOnOtherIncome: number;
  taxOnPropertyIncome: number;
  taxBeforeCredit: number;
  creditableFinanceCosts: number;
  financeCostCredit: number;
  financeCostsCarriedForward: number;
  totalTax: number;
  /** Tax on the property income alone, after the credit (what the property costs you in tax). */
  propertyTaxAfterCredit: number;
  /** What the tax would be if finance costs were still fully deductible (pre-2017 treatment). */
  taxIfFinanceCostsDeductible: number;
  /** Extra tax caused by the finance-cost restriction. Never negative. */
  section24Cost: number;
  /** Property tax as a share of property profit, as a fraction. */
  effectivePropertyRate: number;
  /** Cash left from the property after expenses, finance costs and tax. */
  cashAfterTax: number;
  taxStatus: LandlordTaxStatus;
  /** Marginal rate that applies to the next £1 of property profit, as a fraction. */
  marginalPropertyRate: number;
}

export function personalAllowanceFor(totalIncome: number, rules: LandlordTaxYearRules): number {
  if (!(totalIncome > PA_TAPER_START)) return rules.personalAllowance;
  return Math.max(0, rules.personalAllowance - (totalIncome - PA_TAPER_START) / 2);
}

/** Tax on a slice [from, to) of taxable income at the given rates. */
function taxOnSlice(from: number, to: number, rates: RateSet, rules: LandlordTaxYearRules): number {
  const overlap = (a: number, b: number) => Math.max(0, Math.min(to, b) - Math.max(from, a));
  const basicEnd = rules.basicBand;
  const higherEnd = rules.additionalRateThreshold;
  return (
    overlap(0, basicEnd) * rates.basic +
    overlap(basicEnd, higherEnd) * rates.higher +
    overlap(higherEnd, Number.POSITIVE_INFINITY) * rates.additional
  );
}

interface Core {
  personalAllowance: number;
  taxableIncome: number;
  otherTaxable: number;
  propertyTaxable: number;
  taxOnOther: number;
  taxOnProperty: number;
}

function incomeTaxCore(other: number, propertyProfit: number, rules: LandlordTaxYearRules): Core {
  const total = other + propertyProfit;
  const personalAllowance = personalAllowanceFor(total, rules);
  const taxableIncome = Math.max(0, total - personalAllowance);
  // The allowance is used against other income first, then property income.
  const otherTaxable = Math.max(0, other - personalAllowance);
  const propertyTaxable = Math.max(0, taxableIncome - otherTaxable);
  return {
    personalAllowance,
    taxableIncome,
    otherTaxable,
    propertyTaxable,
    taxOnOther: taxOnSlice(0, otherTaxable, rules.otherRates, rules),
    taxOnProperty: taxOnSlice(otherTaxable, otherTaxable + propertyTaxable, rules.propertyRates, rules),
  };
}

function nz(n: number | undefined): number {
  return Number.isFinite(n) && (n as number) > 0 ? (n as number) : 0;
}

export function calculateLandlordTax(input: LandlordTaxInput): LandlordTaxResult {
  const rules = LANDLORD_TAX_YEARS[input.taxYear];
  const rent = nz(input.rentalIncome);
  const expenses = nz(input.allowableExpenses);
  const finance = nz(input.financeCosts);
  const broughtForward = nz(input.financeCostsBroughtForward);
  const other = nz(input.otherIncome);
  const creditRate = input.financeCreditRateOverride ?? rules.financeCreditRate;

  // The £1,000 property allowance replaces actual expenses. We only apply it when it is worth more
  // than the expenses and there are no finance costs (a landlord with a mortgage is not in this case).
  const propertyAllowanceUsed = rent > 0 && finance === 0 && broughtForward === 0 && PROPERTY_ALLOWANCE > expenses;
  const deduction = propertyAllowanceUsed ? Math.min(PROPERTY_ALLOWANCE, rent) : expenses;
  const rawProfit = rent - deduction;
  const propertyProfit = Math.max(0, rawProfit);
  const propertyLoss = Math.max(0, -rawProfit);

  const core = incomeTaxCore(other, propertyProfit, rules);
  const taxBeforeCredit = core.taxOnOther + core.taxOnProperty;

  // Section 24: a credit of creditRate x the lowest of finance costs (plus brought forward),
  // property profit and income above the personal allowance. It cannot create a refund.
  // Claiming the property allowance means no expenses, so no finance-cost credit either.
  const financePool = propertyAllowanceUsed ? 0 : finance + broughtForward;
  const creditableFinanceCosts = Math.min(financePool, propertyProfit, core.taxableIncome);
  const financeCostCredit = Math.min(creditableFinanceCosts * creditRate, taxBeforeCredit);
  const financeCostsCarriedForward = Math.max(0, financePool - creditableFinanceCosts);
  const totalTax = Math.max(0, taxBeforeCredit - financeCostCredit);

  // Same year with finance costs treated as a normal expense.
  const profitIfDeductible = Math.max(0, rent - (propertyAllowanceUsed ? deduction : expenses + finance));
  const coreIfDeductible = incomeTaxCore(other, profitIfDeductible, rules);
  const taxIfFinanceCostsDeductible = coreIfDeductible.taxOnOther + coreIfDeductible.taxOnProperty;

  const taxOnOtherAlone = incomeTaxCore(other, 0, rules).taxOnOther;
  const propertyTaxAfterCredit = Math.max(0, totalTax - taxOnOtherAlone);

  const taxableTop = core.otherTaxable + core.propertyTaxable;
  const marginalPropertyRate =
    taxableTop >= rules.additionalRateThreshold
      ? rules.propertyRates.additional
      : taxableTop >= rules.basicBand
        ? rules.propertyRates.higher
        : rules.propertyRates.basic;

  const financeSpent = propertyAllowanceUsed ? 0 : finance;
  const cashAfterTax = rent - (propertyAllowanceUsed ? 0 : expenses) - financeSpent - propertyTaxAfterCredit;

  return {
    rules,
    financeCreditRateUsed: creditRate,
    rentalIncome: rent,
    expensesClaimed: deduction,
    propertyAllowanceUsed,
    propertyProfit,
    propertyLoss,
    financeCosts: finance,
    otherIncome: other,
    totalIncome: other + propertyProfit,
    personalAllowance: core.personalAllowance,
    taxableIncome: core.taxableIncome,
    taxOnOtherIncome: core.taxOnOther,
    taxOnPropertyIncome: core.taxOnProperty,
    taxBeforeCredit,
    creditableFinanceCosts,
    financeCostCredit,
    financeCostsCarriedForward,
    totalTax,
    propertyTaxAfterCredit,
    taxIfFinanceCostsDeductible,
    section24Cost: Math.max(0, totalTax - taxIfFinanceCostsDeductible),
    effectivePropertyRate: propertyProfit > 0 ? propertyTaxAfterCredit / propertyProfit : 0,
    cashAfterTax,
    taxStatus: core.taxableIncome > rules.basicBand ? "higher-additional-rate" : "basic-rate",
    marginalPropertyRate,
  };
}

/** The figures an SA302-style summary shows for the property business. */
export interface Sa302StyleSummary {
  taxYear: LandlordTaxYear;
  rentalIncome: number;
  expensesClaimed: number;
  /** Net property profit. Finance costs are NOT taken off it since 2020/21: they sit in a separate box. */
  netPropertyProfit: number;
  financeCostsShownSeparately: number;
  otherIncome: number;
  totalIncomeReceived: number;
  taxCalculated: number;
}

export function toSa302StyleSummary(r: LandlordTaxResult): Sa302StyleSummary {
  return {
    taxYear: r.rules.year,
    rentalIncome: r.rentalIncome,
    expensesClaimed: r.expensesClaimed,
    netPropertyProfit: r.propertyProfit,
    financeCostsShownSeparately: r.propertyAllowanceUsed ? 0 : r.financeCosts,
    otherIncome: r.otherIncome,
    totalIncomeReceived: r.totalIncome,
    taxCalculated: r.totalTax,
  };
}

export interface LenderCoverView {
  requiredIcrPercent: number;
  dscr: DscrResult | null;
}

export interface ExpenseScenarioResult {
  base: LandlordTaxResult;
  withExtra: LandlordTaxResult;
  extraExpenses: number;
  /** Positive = tax saved by claiming the extra expenses. */
  taxSaved: number;
  /** Positive = the property profit on the return drops by this much. */
  profitReduction: number;
  /** Positive = total income a lender reading the SA302 would see drops by this much. */
  assessedIncomeReduction: number;
  /** Tax saved per £1 of extra expenses claimed. */
  taxSavedPerPound: number;
  statusChanged: boolean;
  baseCover: LenderCoverView;
  extraCover: LenderCoverView;
}

/**
 * What claiming `extraExpenses` more does: tax saved, profit on the return, and the buy-to-let
 * coverage test. Rent is the gross annual rent, so a lender testing rent against the payment
 * is unaffected, but the tax position (and so the usual required ICR) can change.
 */
export function calculateExpenseScenario(
  input: LandlordTaxInput,
  extraExpenses: number,
  monthlyMortgagePayment: number
): ExpenseScenarioResult {
  const extra = nz(extraExpenses);
  const base = calculateLandlordTax(input);
  const withExtra = calculateLandlordTax({ ...input, allowableExpenses: nz(input.allowableExpenses) + extra });

  const cover = (r: LandlordTaxResult): LenderCoverView => {
    const requiredIcrPercent = STANDARD_ICR_PERCENT_BY_TAX_STATUS[r.taxStatus];
    const payment = nz(monthlyMortgagePayment);
    return {
      requiredIcrPercent,
      dscr: payment > 0 ? calculateDscr(payment, r.rentalIncome / 12, requiredIcrPercent) : null,
    };
  };

  const taxSaved = base.totalTax - withExtra.totalTax;
  return {
    base,
    withExtra,
    extraExpenses: extra,
    taxSaved,
    profitReduction: base.propertyProfit - withExtra.propertyProfit,
    assessedIncomeReduction: base.totalIncome - withExtra.totalIncome,
    taxSavedPerPound: extra > 0 ? taxSaved / extra : 0,
    statusChanged: base.taxStatus !== withExtra.taxStatus,
    baseCover: cover(base),
    extraCover: cover(withExtra),
  };
}
