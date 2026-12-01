/**
 * Enquiry clicks are recorded as a virtual page view, because Vercel Web Analytics custom events
 * are not available on the free plan. Only the page the visitor was on is recorded, nothing they typed.
 * In reports: paths starting with this prefix are clicks, not real page views.
 */
export const ENQUIRY_CLICK_PREFIX = "/enquiry-click";

export function enquiryClickPath(pathname: string): string {
  return `${ENQUIRY_CLICK_PREFIX}${pathname === "/" ? "/home" : pathname}`;
}
