"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  LANDLORD_PROPERTY_TYPE_OPTIONS,
  LANDLORD_TAX_YEARS,
  LANDLORD_TAX_YEAR_OPTIONS,
  NOT_CLAIMABLE,
  calculateExpenseScenario,
  promptsFor,
  toSa302StyleSummary,
  type LandlordPropertyType,
  type LandlordTaxYear,
} from "@/lib/calc";
import { formatGbp, formatPercent } from "@/lib/format";
import { CalculatorPage } from "@/components/CalculatorPage";
import { Field, NumberInput, SelectInput } from "@/components/Field";
import { Section } from "@/components/Section";
import { StatTile } from "@/components/StatTile";
import { LandlordTaxGuide } from "@/content/guides/landlordTax";

type CreditChoice = "default" | "basic";

const YEAR_OPTIONS = LANDLORD_TAX_YEAR_OPTIONS.map((y) => ({
  value: y,
  label: LANDLORD_TAX_YEARS[y].status === "announced" ? `${y} (announced, not yet law)` : y,
}));

export default function LandlordTaxCalculatorClient() {
  const [taxYear, setTaxYear] = useState<LandlordTaxYear>("2026/27");
  const [propertyType, setPropertyType] = useState<LandlordPropertyType>("house");
  const [otherIncome, setOtherIncome] = useState(45_000);
  const [rentalIncome, setRentalIncome] = useState(18_000);
  const [allowableExpenses, setAllowableExpenses] = useState(3_000);
  const [financeCosts, setFinanceCosts] = useState(6_000);
  const [extraExpenses, setExtraExpenses] = useState(1_500);
  const [monthlyPayment, setMonthlyPayment] = useState(900);
  const [creditChoice, setCreditChoice] = useState<CreditChoice>("default");

  const rules = LANDLORD_TAX_YEARS[taxYear];
  // Only 2027/28 has an unpublished credit rate, so only there does the choice matter.
  const creditOverride = !rules.financeCreditRatePublished && creditChoice === "basic" ? 0.2 : undefined;

  const scenario = useMemo(
    () =>
      calculateExpenseScenario(
        { taxYear, otherIncome, rentalIncome, allowableExpenses, financeCosts, financeCreditRateOverride: creditOverride },
        extraExpenses,
        monthlyPayment
      ),
    [taxYear, otherIncome, rentalIncome, allowableExpenses, financeCosts, creditOverride, extraExpenses, monthlyPayment]
  );
  const r = scenario.base;
  const sa = toSa302StyleSummary(r);
  const saExtra = toSa302StyleSummary(scenario.withExtra);
  const prompts = promptsFor(propertyType);
  const pct = (x: number) => formatPercent(x * 100, 0);

  return (
    <CalculatorPage
      slug="landlord-tax-calculator"
      h1="Landlord Tax Calculator UK"
      intro="Work out the income tax on your rental profit, including the Section 24 mortgage interest credit, for 2025/26, 2026/27 and the announced 2027/28 property rates. Then see what claiming more allowable expenses does to your tax and to the profit a lender reads from your tax return."
      disclaimer="Estimates only, for an individual landlord in England, Wales or Northern Ireland with one combined UK property business. Excludes Scottish rates, partnerships, trusts, companies, savings and dividend income, losses brought forward, pension or Gift Aid band changes and National Insurance. The 2027/28 property rates were announced at Budget 2026 and are not yet law. Not tax advice: speak to an accountant. How a lender uses your tax return differs between lenders."
      inputs={
        <>
          <Section title="Your property income">
            <div className="grid grid-cols-1 gap-3">
              <Field label="Tax year">
                <SelectInput value={taxYear} onChange={setTaxYear} options={YEAR_OPTIONS} />
              </Field>
              <Field label="Type of property" hint="Changes the expense prompts below. The tax maths is the same.">
                <SelectInput value={propertyType} onChange={setPropertyType} options={LANDLORD_PROPERTY_TYPE_OPTIONS} />
              </Field>
              <Field label="Other taxable income (salary or self-employed profit)" hint="Your other income uses up your personal allowance and tax bands first">
                <NumberInput prefix="£" value={otherIncome} onChange={setOtherIncome} />
              </Field>
              <Field label="Rent received in the year" hint="Total rent for the tax year, from all your lets together">
                <NumberInput prefix="£" value={rentalIncome} onChange={setRentalIncome} />
              </Field>
              <Field label="Allowable expenses claimed" hint="Repairs, insurance, agent fees and so on. Leave out mortgage interest.">
                <NumberInput prefix="£" value={allowableExpenses} onChange={setAllowableExpenses} />
              </Field>
              <Field label="Residential finance costs" hint="Mortgage interest, arrangement and broker fees, loan interest. These get a tax credit, not a deduction.">
                <NumberInput prefix="£" value={financeCosts} onChange={setFinanceCosts} />
              </Field>
              {!rules.financeCreditRatePublished && (
                <Field
                  label="Finance cost credit rate for 2027/28"
                  hint="gov.uk has not yet said which rate the credit uses in 2027/28. We assume it follows the new 24% property basic rate."
                >
                  <SelectInput<CreditChoice>
                    value={creditChoice}
                    onChange={setCreditChoice}
                    options={[
                      { value: "default", label: "24% (property basic rate, our assumption)" },
                      { value: "basic", label: "20% (current basic rate)" },
                    ]}
                  />
                </Field>
              )}
            </div>
          </Section>

          <Section title="What if you claim more expenses?">
            <div className="grid grid-cols-1 gap-3">
              <Field label="Extra allowable expenses you could claim" hint="Only costs that are wholly and exclusively for the rental business. See the prompts below.">
                <NumberInput prefix="£" value={extraExpenses} onChange={setExtraExpenses} />
              </Field>
              <Field label="Monthly mortgage payment (optional)" hint="Used to test rent cover at the usual interest coverage for your tax position">
                <NumberInput prefix="£" value={monthlyPayment} onChange={setMonthlyPayment} />
              </Field>
            </div>
          </Section>
        </>
      }
      results={
        <>
          {rules.status === "announced" && (
            <div className="rounded-lg border border-[#e0c37a] bg-[#fff8e6] p-3 text-sm" role="note">
              <strong>Announced, not yet law.</strong> The 2027/28 property rates of 24%, 44% and 49% were announced at Budget 2026
              and are due to be legislated in Finance Bill 2026-27. Figures for this year may change.{" "}
              <a
                className="underline"
                href="https://www.gov.uk/government/publications/income-tax-changes-to-tax-rates-for-property-and-savings-income"
                rel="noopener noreferrer"
                target="_blank"
              >
                Source: gov.uk policy paper, 29 Oct 2026
              </a>
              .
            </div>
          )}

          <Section title={`Your tax for ${taxYear}`}>
            <div className="grid grid-cols-2 gap-3">
              <StatTile label="Total income tax" value={formatGbp(r.totalTax)} accent="primary" subValue="All your income, after the credit" />
              <StatTile
                label="Tax on the property"
                value={formatGbp(r.propertyTaxAfterCredit)}
                subValue={`${formatPercent(r.effectivePropertyRate * 100, 1)} of the rental profit`}
              />
              <StatTile
                label="Section 24 cost"
                value={formatGbp(r.section24Cost)}
                accent={r.section24Cost > 0 ? "warning" : "default"}
                subValue="Extra tax from the interest restriction"
              />
              <StatTile label="Cash left after tax" value={formatGbp(r.cashAfterTax)} subValue="Rent less expenses, finance costs and tax" />
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <tbody>
                  <Row label="Rent received" value={formatGbp(r.rentalIncome)} />
                  <Row
                    label={r.propertyAllowanceUsed ? "Property allowance used instead of expenses" : "Less allowable expenses"}
                    value={`-${formatGbp(r.expensesClaimed)}`}
                  />
                  <Row label="Rental profit (before finance costs)" value={formatGbp(r.propertyProfit)} strong />
                  <Row label="Other income" value={formatGbp(r.otherIncome)} />
                  <Row label="Personal allowance" value={`-${formatGbp(r.personalAllowance)}`} />
                  <Row label="Taxable income" value={formatGbp(r.taxableIncome)} strong />
                  <Row label="Tax on other income" value={formatGbp(r.taxOnOtherIncome)} />
                  <Row
                    label={`Tax on property income (${pct(rules.propertyRates.basic)} / ${pct(rules.propertyRates.higher)} / ${pct(rules.propertyRates.additional)})`}
                    value={formatGbp(r.taxOnPropertyIncome)}
                  />
                  <Row
                    label={`Finance cost credit (${pct(r.financeCreditRateUsed)} of ${formatGbp(r.creditableFinanceCosts)})`}
                    value={`-${formatGbp(r.financeCostCredit)}`}
                  />
                  <Row label="Total income tax" value={formatGbp(r.totalTax)} strong />
                </tbody>
              </table>
            </div>
            {r.financeCostsCarriedForward > 0 && (
              <p className="mt-3 text-sm text-[var(--bb-muted)]">
                {formatGbp(r.financeCostsCarriedForward)} of finance costs could not be used this year and carries forward to the next.
              </p>
            )}
            {r.propertyLoss > 0 && (
              <p className="mt-3 text-sm text-[var(--bb-muted)]">
                Expenses are higher than rent, so there is a loss of {formatGbp(r.propertyLoss)}. Losses carry forward against future rental profit. This tool does not model them.
              </p>
            )}
          </Section>

          <Section title="Claiming more expenses: tax and what a lender sees">
            {scenario.extraExpenses > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <StatTile
                    label="Tax saved"
                    value={formatGbp(scenario.taxSaved)}
                    accent="primary"
                    subValue={`${formatPercent(scenario.taxSavedPerPound * 100, 0)} of the extra expense`}
                  />
                  <StatTile
                    label="Profit a lender sees"
                    value={formatGbp(scenario.withExtra.propertyProfit)}
                    accent="warning"
                    subValue={`Down ${formatGbp(scenario.profitReduction)} from ${formatGbp(scenario.base.propertyProfit)}`}
                  />
                </div>
                <p className="mt-3 text-sm">
                  Claiming {formatGbp(scenario.extraExpenses)} more saves {formatGbp(scenario.taxSaved)} in tax and lowers the property profit
                  on your return by the same {formatGbp(scenario.profitReduction)}. If a lender reads your income from your SA302 or tax
                  calculation, it sees the lower figure. Each £1 claimed saves about {Math.round(scenario.taxSavedPerPound * 100)}p of
                  tax and shows £1 less income.
                </p>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[var(--bb-muted)]">
                        <th scope="col" className="font-medium py-1 pr-4">SA302-style summary</th>
                        <th scope="col" className="font-medium py-1 pr-4">As entered</th>
                        <th scope="col" className="font-medium py-1">With extra claim</th>
                      </tr>
                    </thead>
                    <tbody>
                      <Row3 label="Rent received" a={formatGbp(sa.rentalIncome)} b={formatGbp(saExtra.rentalIncome)} />
                      <Row3 label="Expenses claimed" a={formatGbp(sa.expensesClaimed)} b={formatGbp(saExtra.expensesClaimed)} />
                      <Row3 label="Net property profit" a={formatGbp(sa.netPropertyProfit)} b={formatGbp(saExtra.netPropertyProfit)} strong />
                      <Row3
                        label="Finance costs (separate box)"
                        a={formatGbp(sa.financeCostsShownSeparately)}
                        b={formatGbp(saExtra.financeCostsShownSeparately)}
                      />
                      <Row3 label="Other income" a={formatGbp(sa.otherIncome)} b={formatGbp(saExtra.otherIncome)} />
                      <Row3 label="Total income shown" a={formatGbp(sa.totalIncomeReceived)} b={formatGbp(saExtra.totalIncomeReceived)} strong />
                      <Row3 label="Income tax calculated" a={formatGbp(sa.taxCalculated)} b={formatGbp(saExtra.taxCalculated)} />
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs text-[var(--bb-muted)]">
                  Finance costs are not taken off the profit figure: since 2020/21 they sit in their own box and only earn the tax credit. An
                  illustration of the layout, not an official HMRC document.
                </p>

                <h3 className="mt-5 text-sm font-semibold">Rent cover on a buy-to-let</h3>
                <p className="mt-1 text-sm">
                  A buy-to-let lender mostly tests the rent against the mortgage payment, so extra expenses do not reduce the rent figure. Your tax
                  position can still set how much cover is asked for: lenders commonly ask for about{" "}
                  125% if you pay basic rate tax and 145% if you pay higher or additional rate on your own name. This
                  is the same standard figure as our{" "}
                  <Link href="/btl-icr-calculator" className="underline">buy-to-let ICR calculator</Link>, and lenders differ.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <CoverTile
                    title="As entered"
                    status={scenario.base.taxStatus}
                    required={scenario.baseCover.requiredIcrPercent}
                    dscr={scenario.baseCover.dscr?.dscrPercent ?? null}
                    passes={scenario.baseCover.dscr?.passes ?? null}
                  />
                  <CoverTile
                    title="With extra claim"
                    status={scenario.withExtra.taxStatus}
                    required={scenario.extraCover.requiredIcrPercent}
                    dscr={scenario.extraCover.dscr?.dscrPercent ?? null}
                    passes={scenario.extraCover.dscr?.passes ?? null}
                  />
                </div>
                {scenario.statusChanged && (
                  <p className="mt-3 text-sm">
                    The extra claim moves your taxable income across the higher rate threshold, so the usual required cover changes from{" "}
                    {scenario.baseCover.requiredIcrPercent}% to {scenario.extraCover.requiredIcrPercent}%.
                  </p>
                )}
                <p className="mt-3 text-sm">
                  <strong>Do not claim an expense just to change these numbers.</strong> Claim what you are entitled to, and ask a specialist broker
                  before you file if you plan to borrow.
                </p>
              </>
            ) : (
              <p className="text-sm text-[var(--bb-muted)]">Enter an extra expense amount to see the effect on tax and on the profit a lender sees.</p>
            )}
          </Section>

          <Section title={`Expenses to check for: ${LANDLORD_PROPERTY_TYPE_OPTIONS.find((o) => o.value === propertyType)?.label.toLowerCase()}`}>
            <p className="text-sm text-[var(--bb-muted)]">
              Every item is from gov.uk guidance. The test is that the cost is wholly and exclusively for the rental business.
            </p>
            <ul className="mt-3 space-y-3">
              {prompts.map((p) => (
                <li key={p.id} className="border-t border-[var(--bb-border)] pt-3 first:border-0 first:pt-0">
                  <div className="text-sm font-medium">{p.label}</div>
                  <div className="mt-0.5 text-sm text-[var(--bb-muted)]">{p.rule}</div>
                  <a className="mt-0.5 inline-block text-xs underline" href={p.source} target="_blank" rel="noopener noreferrer">
                    Source: gov.uk
                  </a>
                </li>
              ))}
            </ul>
            <h3 className="mt-5 text-sm font-semibold">Not claimable</h3>
            <ul className="mt-2 space-y-2">
              {NOT_CLAIMABLE.map((n) => (
                <li key={n.label} className="text-sm text-[var(--bb-muted)]">
                  {n.label}{" "}
                  <a className="text-xs underline" href={n.source} target="_blank" rel="noopener noreferrer">
                    Source: gov.uk
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        </>
      }
      explanation={
        <>
          <p>
            Your other income (salary or self-employed profit) uses your personal allowance and the lower tax bands first. Rental profit sits on top. In
            2027/28 the personal allowance is also applied to other income before property income, as the government has said it will.
          </p>
          <p>
            Mortgage interest and other residential finance costs are not deducted from the rental profit. Instead you get a tax reduction of the basic
            rate on the lowest of your finance costs, your rental profit and your income above the personal allowance. Any unused finance costs carry
            forward. A basic rate taxpayer is usually no worse off. A higher or additional rate taxpayer pays more.
          </p>
          <p>
            Thresholds are assumed to stay frozen at £12,570 personal allowance and £50,270 higher rate threshold. The tax tool covers one property
            business as an individual, not through a limited company.
          </p>
        </>
      }
      guide={<LandlordTaxGuide />}
      faqs={[
        {
          question: "What are the landlord tax rates for 2027/28?",
          answer:
            "From 6 April 2027 the government says property income will be taxed at 24% basic, 44% higher and 49% additional rate in England, Wales and Northern Ireland. These were announced at Budget 2026 and are due to be legislated in Finance Bill 2026-27, so they are not yet law. Salary and other non-property income keep the 20%, 40% and 45% rates.",
        },
        {
          question: "What is the Section 24 finance cost credit?",
          answer:
            "Since 6 April 2020 individual landlords cannot deduct residential mortgage interest from their rent. They get a tax reduction at the basic rate on the lowest of finance costs, rental profit and income above the personal allowance instead.",
        },
        {
          question: "What rate does the finance cost credit use in 2027/28?",
          answer:
            "gov.uk has not published this yet. This calculator assumes it follows the new 24% property basic rate and lets you switch to 20% to compare.",
        },
        {
          question: "Does claiming more expenses affect my mortgage application?",
          answer:
            "It can. More expenses lower the property profit on your tax return, so a lender that reads income from your SA302 or tax calculation sees a lower figure. A buy-to-let lender that tests rent against the mortgage payment is not affected by your expenses, but may ask for more cover from a higher rate taxpayer. Lenders differ, so check before you file.",
        },
        {
          question: "Can I claim the whole mortgage payment?",
          answer:
            "No. Only the interest and finance costs count, and for residential lets they earn the tax credit rather than a deduction. The capital repayment is never an expense. Interest on a commercial let can be deducted as an expense.",
        },
        {
          question: "Is this tax advice?",
          answer:
            "No. It is an estimate based on published rates. Your accountant or HMRC can confirm your own position.",
        },
      ]}
    />
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <tr className="border-t border-[var(--bb-border)] first:border-0">
      <td className={`py-1.5 pr-4 ${strong ? "font-medium" : ""}`}>{label}</td>
      <td className={`py-1.5 text-right tabular-nums ${strong ? "font-medium" : ""}`}>{value}</td>
    </tr>
  );
}

function Row3({ label, a, b, strong }: { label: string; a: string; b: string; strong?: boolean }) {
  return (
    <tr className="border-t border-[var(--bb-border)]">
      <td className={`py-1.5 pr-4 ${strong ? "font-medium" : ""}`}>{label}</td>
      <td className={`py-1.5 pr-4 tabular-nums ${strong ? "font-medium" : ""}`}>{a}</td>
      <td className={`py-1.5 tabular-nums ${strong ? "font-medium" : ""}`}>{b}</td>
    </tr>
  );
}

function CoverTile({
  title,
  status,
  required,
  dscr,
  passes,
}: {
  title: string;
  status: "basic-rate" | "higher-additional-rate" | "limited-company";
  required: number;
  dscr: number | null;
  passes: boolean | null;
}) {
  return (
    <StatTile
      label={title}
      value={dscr == null ? `${required}% needed` : `${formatPercent(dscr, 0)} cover`}
      accent={passes == null ? "default" : passes ? "primary" : "warning"}
      subValue={`${status === "basic-rate" ? "Basic rate" : "Higher rate"} taxpayer, ${required}% required${
        passes == null ? "" : passes ? ", meets it" : ", falls short"
      }`}
    />
  );
}
