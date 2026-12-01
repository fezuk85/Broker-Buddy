"use client";

import { pageview } from "@vercel/analytics";
import { useEffect } from "react";
import { enquiryClickPath } from "@/lib/enquiryClick";

export function countEnquiryClick() {
  const path = enquiryClickPath(window.location.pathname);
  pageview({ path, route: path });
}

/** Counts clicks on any email link on the site. Renders nothing. */
export function EnquiryClickCounter() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.target instanceof Element && e.target.closest('a[href^="mailto:"]')) countEnquiryClick();
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
