import type { LeadSource } from "../../generated/prisma/client.js";

export interface LeadScoringInput { email?: string | null; phone?: string | null; title?: string | null; companyId?: string | null; source?: LeadSource | string; }

/** Explainable heuristic score (0-100). Replace only after enough conversion data exists. */
export function calculateLeadScore(input: LeadScoringInput): number {
  let score = 10;
  if (input.email?.trim()) score += 20;
  if (input.phone?.trim()) score += 15;
  if (input.title?.trim()) score += 10;
  if (input.companyId) score += 15;
  const source = input.source ?? "OTHER";
  if (source === "REFERRAL") score += 25;
  else if (source === "LINKEDIN") score += 15;
  else if (source === "WEBSITE") score += 12;
  else if (source === "OUTBOUND") score += 5;
  return Math.min(100, score);
}
