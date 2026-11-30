import { calculateLeadScore } from "./lead-scoring.js";

describe("calculateLeadScore", () => {
  it("returns a bounded score for a complete referral lead", () => {
    expect(calculateLeadScore({ email: "a@b.com", phone: "123", title: "CEO", companyId: "c1", source: "REFERRAL" })).toBe(95);
  });
  it("rewards richer lead records without exceeding 100", () => {
    expect(calculateLeadScore({ email: "a@b.com", phone: "123", title: "CEO", companyId: "c1", source: "REFERRAL" })).toBeLessThanOrEqual(100);
    expect(calculateLeadScore({ email: "a@b.com", source: "WEBSITE" })).toBeGreaterThan(calculateLeadScore({ source: "OTHER" }));
  });
  it("does not award contact points for blank fields", () => {
    expect(calculateLeadScore({ email: " ", phone: "", source: "OTHER" })).toBe(10);
  });
});
