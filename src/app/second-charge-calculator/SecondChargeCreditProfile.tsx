"use client";

import {
  SIMPLE_PROFILE_OPTIONS,
  SimpleCreditProfile,
  simpleProfileRate,
} from "@/lib/rates/secondChargeRateCard";

/**
 * Three-way credit picker (Prime / Average / Adverse). Choosing one fills the annual interest rate
 * with that profile's indicative rate; the rate stays editable below. The figures come from a real
 * lender's published rate card (see secondChargeRateCard.ts), shown generically and not attributed.
 */
export function SecondChargeCreditProfile({
  selected,
  onSelect,
}: {
  selected: SimpleCreditProfile | null;
  onSelect: (profile: SimpleCreditProfile, ratePercent: number) => void;
}) {
  return (
    <div className="rounded-lg border border-[var(--bb-border)] p-3">
      <p className="text-sm font-medium text-[var(--bb-foreground)]">Borrower&apos;s credit profile</p>
      <div role="group" aria-label="Borrower's credit profile" className="mt-2 grid grid-cols-3 gap-2">
        {SIMPLE_PROFILE_OPTIONS.map((o) => {
          const active = o.value === selected;
          const rate = simpleProfileRate(o.value);
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(o.value, rate)}
              className={`bb-tap-target rounded-lg border px-2 py-2 text-left ${
                active
                  ? "border-[var(--bb-primary)] bg-[color-mix(in_srgb,var(--bb-primary)_8%,white)]"
                  : "border-[var(--bb-border)] bg-white"
              }`}
            >
              <span className="block text-sm font-medium">{o.label}</span>
              <span className="block text-sm font-semibold">from {rate.toFixed(2)}%</span>
              <span className="mt-0.5 block text-xs text-[var(--bb-muted)]">{o.hint}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-[var(--bb-muted)]">
        Typical starting &quot;from&quot; fixed rates for a low LTV loan, based on specialist lender pricing published in August 2026.
        Rates rise as combined LTV rises. Not a quote: type your own rate below if you have one.
      </p>
    </div>
  );
}
