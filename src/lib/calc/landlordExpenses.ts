/**
 * "Have you claimed this?" prompts for landlords, by property type. Every item comes from the
 * gov.uk guidance below and carries its source. Nothing here is a tip to stretch the rules: the
 * test on every line is HMRC's own "wholly and exclusively for the purposes of renting out the
 * property". Capital items are listed as NOT claimable so nobody claims them by mistake.
 *
 * Source pages (checked 23 Dec 2026):
 * - RENTAL_GUIDANCE_URL, "Income Tax when you rent out a property: working out your rental income"
 *   (last updated 19 Mar 2025).
 */

export const RENTAL_GUIDANCE_URL = "https://www.gov.uk/guidance/income-tax-when-you-rent-out-a-property-working-out-your-rental-income";

export type LandlordPropertyType = "house" | "flat" | "hmo" | "furnished" | "commercial";

export const LANDLORD_PROPERTY_TYPE_OPTIONS: { value: LandlordPropertyType; label: string }[] = [
  { value: "house", label: "House or flat let to one household" },
  { value: "flat", label: "Leasehold flat" },
  { value: "hmo", label: "HMO or shared house" },
  { value: "furnished", label: "Furnished let" },
  { value: "commercial", label: "Commercial or mixed-use" },
];

export interface ExpensePrompt {
  id: string;
  label: string;
  /** What gov.uk says, in plain words. */
  rule: string;
  /** Property types this prompt is shown for. */
  types: LandlordPropertyType[];
  source: string;
}

const ALL: LandlordPropertyType[] = ["house", "flat", "hmo", "furnished", "commercial"];

export const EXPENSE_PROMPTS: ExpensePrompt[] = [
  {
    id: "repairs",
    label: "Repairs and maintenance",
    rule: "A repair restores something to its original condition, for example replacing a broken boiler or redecorating between tenants. It is not claimable if it improves the property.",
    types: ALL,
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "insurance",
    label: "Landlord insurance",
    rule: "Landlords' policies for buildings, contents and public liability can be claimed.",
    types: ALL,
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "agent",
    label: "Letting agent and management fees",
    rule: "Letting agent fees and management fees can be claimed.",
    types: ALL,
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "accountant",
    label: "Accountant's fees",
    rule: "Accountant's fees can be claimed.",
    types: ALL,
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "utilities",
    label: "Utilities and council tax you pay yourself",
    rule: "Water rates, council tax, gas and electricity can be claimed if you pay them, for example during voids or where the rent includes bills.",
    types: ALL,
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "services",
    label: "Cleaning and gardening",
    rule: "The cost of services, including the wages of gardeners and cleaners, can be claimed.",
    types: ALL,
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "advertising",
    label: "Advertising for tenants, phone and stationery",
    rule: "Direct costs such as phone calls, stationery and advertising for new tenants can be claimed. Private phone calls cannot.",
    types: ALL,
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "legal",
    label: "Legal fees on short lets and renewals",
    rule: "Legal fees for lets of a year or less, or for renewing a lease for less than 50 years, can be claimed.",
    types: ALL,
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "vehicle",
    label: "Vehicle running costs for the rental business",
    rule: "Only the proportion used for your rental business, including mileage rate deductions. Keep a mileage log of journeys that are solely for the property business.",
    types: ALL,
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "service-charge",
    label: "Ground rent and service charges",
    rule: "Rents (if you are sub-letting), ground rents and service charges can be claimed.",
    types: ["flat", "commercial"],
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "communal",
    label: "Cleaning, heating and hot water of communal areas",
    rule: "If you provide services such as cleaning of communal areas, hot water or heating, the rent you charge for them counts as income, and the costs of providing them can be claimed.",
    types: ["flat", "hmo"],
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "domestic-items",
    label: "Replacing furniture, appliances, carpets and kitchenware",
    rule: "Replacement of domestic items relief covers swapping an old item for a new one in a dwelling: beds, free-standing wardrobes, curtains, carpets, fridges, televisions, crockery. Only the cost of an equivalent item counts if the new one is an upgrade. Not available for the first purchase, and not if you rent out a room in your own home.",
    types: ["furnished", "hmo", "house", "flat"],
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "small-items",
    label: "Small low-value items replaced regularly",
    rule: "The cost of replacing small items such as cutlery, crockery, cushions and bed linen is allowable if they are low value, have a short life and are replaced regularly.",
    types: ["furnished", "hmo"],
    source: RENTAL_GUIDANCE_URL,
  },
  {
    id: "commercial-interest",
    label: "Mortgage interest on a commercial let",
    rule: "Interest on a mortgage to buy a non-residential let property can be deducted as an expense. Only residential finance costs are restricted to the 20% credit, so put commercial interest in the expenses box, not the finance costs box.",
    types: ["commercial"],
    source: RENTAL_GUIDANCE_URL,
  },
];

/** Things HMRC says you cannot claim. Shown as a warning list. */
export const NOT_CLAIMABLE: { label: string; source: string }[] = [
  {
    label: "Improvements, which are capital expenditure: an extension, a first security system, a higher-specification kitchen. (Replacement of domestic items relief is the exception.)",
    source: RENTAL_GUIDANCE_URL,
  },
  {
    label: "The capital part of your mortgage payment. Only the interest and fees are relieved, and for residential lets only as the tax credit.",
    source: RENTAL_GUIDANCE_URL,
  },
  {
    label: "Work to put a run-down property into a fit state to let for the first time. This is usually capital.",
    source: RENTAL_GUIDANCE_URL,
  },
  {
    label: "Private phone calls, clothing and anything that is not solely for the rental business.",
    source: RENTAL_GUIDANCE_URL,
  },
];

export function promptsFor(type: LandlordPropertyType): ExpensePrompt[] {
  return EXPENSE_PROMPTS.filter((p) => p.types.includes(type));
}

