import Link from "next/link";

export function LandlordTaxGuide() {
  return (
    <>
      <h2>How landlord income tax works for an individual</h2>
      <p>
        If you let property in your own name, the profit is added to your other income and taxed at your marginal
        rates. The profit is your rent less the expenses you can claim. The figures below are for England, Wales and
        Northern Ireland. Scotland sets its own income tax rates.
      </p>

      <h3>What are the property tax rates for each year?</h3>
      <table>
        <thead>
          <tr>
            <th>Tax year</th>
            <th>Basic</th>
            <th>Higher</th>
            <th>Additional</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>2025/26</td><td>20%</td><td>40%</td><td>45%</td><td>In force</td></tr>
          <tr><td>2026/27</td><td>20%</td><td>40%</td><td>45%</td><td>In force</td></tr>
          <tr><td>2027/28</td><td>24%</td><td>44%</td><td>49%</td><td>Announced, not yet law</td></tr>
        </tbody>
      </table>
      <p>
        The 2027/28 rates were announced at Budget 2026 and are due to be legislated in Finance Bill 2026-27. They
        apply to property income only. Salary stays at 20%, 40% and 45%. Source:{" "}
        <a
          href="https://www.gov.uk/government/publications/income-tax-changes-to-tax-rates-for-property-and-savings-income"
          target="_blank"
          rel="noopener noreferrer"
        >
          gov.uk policy paper, 29 October 2026
        </a>
        . An earlier Budget 2025 paper set these at 22%, 42% and 47%. The later paper raises them by a further 2
        percentage points.
      </p>

      <h3>What is Section 24?</h3>
      <p>
        Since 6 April 2020, individual landlords cannot deduct mortgage interest and other residential finance costs
        from their rent. Instead they get a tax reduction at the basic rate. The reduction is the basic rate on the
        lowest of your finance costs, your property profit and your income above the personal allowance. Finance costs
        include mortgage interest, loan interest, and fees for arranging or repaying a mortgage or loan.{" "}
        <a
          href="https://www.gov.uk/guidance/income-tax-when-you-rent-out-a-property-working-out-your-rental-income"
          target="_blank"
          rel="noopener noreferrer"
        >
          Source: gov.uk
        </a>
        . Companies are not affected.
      </p>
      <p>
        gov.uk has not yet said what rate the credit uses once property rates rise in 2027/28. The calculator assumes
        it follows the new 24% property basic rate and lets you compare 20%.
      </p>

      <div className="worked-example">
        <p><strong>Worked example: £60,000 salary, £20,000 rent, £3,000 expenses, £8,000 mortgage interest</strong></p>
        <ul>
          <li>Rental profit is £17,000 (rent less expenses). The £8,000 of interest is not deducted.</li>
          <li>
            2026/27: tax is £11,432 on the salary and £6,800 on the property profit at 40%. The credit is 20% of
            £8,000, or £1,600, so the total is <strong>£16,632</strong>. If the interest were still deductible the tax
            would be £1,600 lower.
          </li>
          <li>
            2027/28 (announced): the property profit is taxed at 44%, so £7,480. With the assumed 24% credit of
            £1,920 the total is <strong>£16,992</strong>, which is £360 more.
          </li>
        </ul>
      </div>

      <h3>How does claiming expenses affect a mortgage application?</h3>
      <p>
        Every allowable expense you claim lowers the property profit on your tax return. That is the right outcome
        for your tax, but a lender that reads your income from an SA302 or tax calculation sees the lower profit.
        Finance costs do not reduce the profit figure because they sit in a separate box. A buy-to-let lender that
        tests rent against the mortgage payment, covered in our{" "}
        <Link href="/btl-icr-calculator">buy-to-let ICR calculator</Link>, does not use your expenses, but it may ask
        for more rent cover if your tax position is higher rate. Lenders differ, so check before you file if you plan
        to borrow.
      </p>
      <p>
        Claim only what the rules allow. HMRC&apos;s test is that the cost is wholly and exclusively for the rental
        business. Improvements are capital, not allowable. If you are planning a purchase, a specialist broker can
        look at how your return will read before you apply. See{" "}
        <Link href="/second-charge-self-employed">second charge for self-employed borrowers</Link> for how profit
        figures are used when income is not a salary.
      </p>
    </>
  );
}
