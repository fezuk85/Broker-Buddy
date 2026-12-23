// Registry of every standalone calculator. Drives the homepage grid, footer links, "related
// calculators" blocks, breadcrumbs/structured data and the sitemap — add new calculators here.

export interface CalculatorInfo {
  slug: string;
  title: string;
  shortTitle: string;
  desc: string;
  related: string[];
}

export const CALCULATORS: CalculatorInfo[] = [
  {
    slug: "stamp-duty-calculator",
    title: "Stamp Duty Calculator",
    shortTitle: "Stamp Duty",
    desc: "SDLT, Land Transaction Tax (Wales) and LBTT (Scotland) — standard, first-time buyer and additional-property rates.",
    related: ["mortgage-affordability-calculator", "ltv-calculator", "mortgage-repayment-calculator"],
  },
  {
    slug: "mortgage-affordability-calculator",
    title: "How Much Can I Borrow?",
    shortTitle: "Affordability",
    desc: "Estimate borrowing from your income and see the monthly cost, LTV and a stress-tested payment.",
    related: ["loan-to-income-calculator", "mortgage-repayment-calculator", "stamp-duty-calculator"],
  },
  {
    slug: "mortgage-overpayment-calculator",
    title: "Mortgage Overpayment Calculator",
    shortTitle: "Overpayments",
    desc: "How much interest and time you save by overpaying monthly or with a lump sum.",
    related: ["mortgage-repayment-calculator", "ltv-calculator", "mortgage-term-age-calculator"],
  },
  {
    slug: "ltv-calculator",
    title: "LTV Calculator",
    shortTitle: "LTV",
    desc: "Loan-to-value, equity and additional borrowing at a glance.",
    related: ["mortgage-repayment-calculator", "second-charge-calculator", "stamp-duty-calculator"],
  },
  {
    slug: "mortgage-repayment-calculator",
    title: "Repayment Calculator",
    shortTitle: "Repayments",
    desc: "Monthly cost for repayment or interest-only mortgages.",
    related: ["mortgage-overpayment-calculator", "mortgage-affordability-calculator", "loan-to-income-calculator"],
  },
  {
    slug: "mortgage-term-age-calculator",
    title: "Age / Max Term Calculator",
    shortTitle: "Age & Term",
    desc: "How age limits your maximum mortgage term.",
    related: ["mortgage-repayment-calculator", "mortgage-affordability-calculator", "loan-to-income-calculator"],
  },
  {
    slug: "loan-to-income-calculator",
    title: "Loan-to-Income Calculator",
    shortTitle: "Loan-to-Income",
    desc: "See your borrowing as a multiple of income.",
    related: ["mortgage-affordability-calculator", "mortgage-repayment-calculator", "salary-calculator"],
  },
  {
    slug: "btl-icr-calculator",
    title: "BTL ICR Calculator",
    shortTitle: "BTL ICR",
    desc: "Rental coverage and required rent at 125%/145%.",
    related: ["rental-yield-calculator", "mortgage-repayment-calculator", "stamp-duty-calculator"],
  },
  {
    slug: "landlord-tax-calculator",
    title: "Landlord Tax Calculator",
    shortTitle: "Landlord Tax",
    desc: "Rental profit tax, Section 24 credit and 2027/28 rates.",
    related: ["btl-icr-calculator", "rental-yield-calculator", "salary-calculator"],
  },
  {
    slug: "rental-yield-calculator",
    title: "Rental Yield Calculator",
    shortTitle: "Rental Yield",
    desc: "Gross yield from purchase price and rent.",
    related: ["btl-icr-calculator", "stamp-duty-calculator", "bridging-interest-calculator"],
  },
  {
    slug: "bridging-interest-calculator",
    title: "Bridging Calculator",
    shortTitle: "Bridging",
    desc: "Retained or serviced interest, fees and total cost.",
    related: ["ltv-calculator", "second-charge-calculator", "rental-yield-calculator"],
  },
  {
    slug: "second-charge-calculator",
    title: "Second & Third Charge Calculator",
    shortTitle: "2nd Charge",
    desc: "Combined LTV across all charges, plus new loan cost.",
    related: ["ltv-calculator", "bridging-interest-calculator", "mortgage-repayment-calculator"],
  },
  {
    slug: "second-charge-vs-early-repayment-charge",
    title: "Second Charge vs Early Repayment Charge",
    shortTitle: "2nd Charge vs ERC",
    desc: "Compare a second charge loan with paying your early repayment charge and remortgaging.",
    related: ["second-charge-calculator", "mortgage-overpayment-calculator", "ltv-calculator"],
  },
  {
    slug: "help-to-buy-fee-calculator",
    title: "Help to Buy Equity Loan Fee Calculator",
    shortTitle: "Help to Buy fees",
    desc: "The fee after year five, how it rises with RPI, and the cost to repay the equity loan.",
    related: ["second-charge-vs-early-repayment-charge", "ltv-calculator", "mortgage-repayment-calculator"],
  },
  {
    slug: "salary-calculator",
    title: "Salary Take-Home Calculator",
    shortTitle: "Salary",
    desc: "Income tax, National Insurance and net pay.",
    related: ["dividend-calculator", "mortgage-affordability-calculator", "loan-to-income-calculator"],
  },
  {
    slug: "dividend-calculator",
    title: "Salary + Dividend Calculator",
    shortTitle: "Salary + Dividends",
    desc: "Combined take-home for salary plus dividends.",
    related: ["salary-calculator", "loan-to-income-calculator", "mortgage-affordability-calculator"],
  },
];

export function getCalculator(slug: string): CalculatorInfo | undefined {
  return CALCULATORS.find((c) => c.slug === slug);
}

/**
 * How the calculators are grouped in the site navigation (header menu, calculator sidebar, home page and footer).
 * Every calculator must appear in exactly one group — calculators.test.ts enforces this.
 */
export interface CalculatorGroup {
  id: string;
  title: string;
  blurb: string;
  slugs: string[];
}

export const CALCULATOR_GROUPS: CalculatorGroup[] = [
  {
    id: "income",
    title: "Income",
    blurb: "Work out take-home pay from salary and dividends.",
    slugs: ["salary-calculator", "dividend-calculator"],
  },
  {
    id: "affordability",
    title: "Affordability & the deal",
    blurb: "How much can be borrowed, and what the purchase looks like.",
    slugs: [
      "mortgage-affordability-calculator",
      "loan-to-income-calculator",
      "ltv-calculator",
      "mortgage-term-age-calculator",
      "stamp-duty-calculator",
    ],
  },
  {
    id: "repayments",
    title: "Repayments",
    blurb: "Monthly cost, and the effect of overpaying.",
    slugs: ["mortgage-repayment-calculator", "mortgage-overpayment-calculator"],
  },
  {
    id: "buy-to-let",
    title: "Buy-to-let",
    blurb: "Rental coverage and yield for investment properties.",
    slugs: ["btl-icr-calculator", "rental-yield-calculator", "landlord-tax-calculator"],
  },
  {
    id: "secured",
    title: "Short-term & secured lending",
    blurb: "Bridging finance and second or third charges.",
    slugs: ["bridging-interest-calculator", "second-charge-calculator", "second-charge-vs-early-repayment-charge", "help-to-buy-fee-calculator"],
  },
];

export function getGroupedCalculators(): { group: CalculatorGroup; calculators: CalculatorInfo[] }[] {
  return CALCULATOR_GROUPS.map((group) => ({
    group,
    calculators: group.slugs
      .map((s) => getCalculator(s))
      .filter((c): c is CalculatorInfo => Boolean(c)),
  }));
}
