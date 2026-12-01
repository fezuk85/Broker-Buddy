import { describe, expect, it } from "vitest";
import { enquiryClickPath } from "./enquiryClick";

describe("enquiryClickPath", () => {
  it("names the page the click came from", () => {
    expect(enquiryClickPath("/mortgage-declined-what-next")).toBe("/enquiry-click/mortgage-declined-what-next");
  });

  it("labels the homepage", () => {
    expect(enquiryClickPath("/")).toBe("/enquiry-click/home");
  });
});
