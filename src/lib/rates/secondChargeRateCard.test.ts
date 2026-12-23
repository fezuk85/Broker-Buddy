import { describe, it, expect } from "vitest";
import { findSecondChargeRate, simpleProfileRate, SIMPLE_PROFILE_OPTIONS } from "./secondChargeRateCard";

describe("findSecondChargeRate", () => {
  it("picks the exact band when combined LTV matches a band ceiling", () => {
    const r = findSecondChargeRate("super-prime", "2yr-fix", 65);
    expect(r).toEqual({ maxLtvBand: 65, ratePercent: 6.39, trackerMarginPercent: null });
  });

  it("rounds up to the next band when combined LTV falls between bands", () => {
    // 62% isn't a band on the card: the next band up (65%) prices it, same as the lender's own card.
    const r = findSecondChargeRate("super-prime", "2yr-fix", 62);
    expect(r?.maxLtvBand).toBe(65);
    expect(r?.ratePercent).toBe(6.39);
  });

  it("returns the tracker margin, not a flat rate, for the tracker product", () => {
    const r = findSecondChargeRate("prime", "boe-tracker", 70);
    expect(r).toEqual({ maxLtvBand: 70, ratePercent: null, trackerMarginPercent: 5.34 });
  });

  it("returns null when the LTV exceeds every band this lender offers for that profile", () => {
    // Specialist tops out at 80% on this card, with no 85% band like the other tiers.
    expect(findSecondChargeRate("specialist", "2yr-fix", 82)).toBeNull();
    expect(findSecondChargeRate("super-prime", "2yr-fix", 90)).toBeNull();
  });
});

describe("simpleProfileRate", () => {
  it("gives one starting rate per profile, from published low-LTV second charge pricing", () => {
    expect(simpleProfileRate("prime")).toBe(6.09);
    expect(simpleProfileRate("average")).toBe(7.29);
    expect(simpleProfileRate("adverse")).toBe(7.49);
  });

  it("never gets cheaper as the credit profile gets worse", () => {
    expect(simpleProfileRate("prime")).toBeLessThan(simpleProfileRate("average"));
    expect(simpleProfileRate("average")).toBeLessThan(simpleProfileRate("adverse"));
  });

  it("offers exactly the three profiles", () => {
    expect(SIMPLE_PROFILE_OPTIONS.map((o) => o.value)).toEqual(["prime", "average", "adverse"]);
  });
});
