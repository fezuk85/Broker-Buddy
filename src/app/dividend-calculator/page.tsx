import type { Metadata } from "next";
import DividendCalculatorClient from "./Client";

export const metadata: Metadata = {
  title: "Salary + Dividend Tax Calculator UK 2026/27",
  description:
    "Free UK salary and dividend tax calculator for company directors. See combined net take-home pay from salary plus dividends.",
  alternates: { canonical: "/dividend-calculator" },
};

export default function Page() {
  return <DividendCalculatorClient />;
}
