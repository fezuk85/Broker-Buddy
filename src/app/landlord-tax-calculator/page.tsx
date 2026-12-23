import type { Metadata } from "next";
import LandlordTaxCalculatorClient from "./Client";

export const metadata: Metadata = {
  title: "Landlord Tax Calculator UK 2026/27: Section 24 and 2027/28 Rates",
  description:
    "Free UK landlord tax calculator. Work out income tax on rental profit with the Section 24 interest credit for 2025/26, 2026/27 and the announced 2027/28 rates, and see how claiming more expenses changes your tax and your SA302 profit.",
  alternates: { canonical: "/landlord-tax-calculator" },
};

export default function Page() {
  return <LandlordTaxCalculatorClient />;
}
