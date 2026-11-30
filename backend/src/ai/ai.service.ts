import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { CrmService } from "../crm/crm.service.js";
import type { AuthenticatedUser } from "../common/user.types.js";

@Injectable()
export class AiService {
  constructor(private readonly crm: CrmService) {}

  async draftFollowUp(user: AuthenticatedUser, leadId: string) {
    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL;
    if (!apiKey || !model) throw new ServiceUnavailableException("AI drafting is not configured. Add OPENAI_API_KEY and OPENAI_MODEL to the API environment.");

    const lead = await this.crm.getLeadForAi(user, leadId);
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        input: [
          { role: "system", content: "You are a thoughtful B2B sales assistant. Draft one concise, helpful, non-deceptive follow-up email. Do not invent a prior conversation, product capability, price, promise, or fact. Use placeholders where details are missing. Return only a subject line and email body." },
          { role: "user", content: JSON.stringify({ name: lead.name, jobTitle: lead.title, company: lead.company?.name ?? null, source: lead.source, status: lead.status, notes: lead.notes ?? null }) },
        ],
        max_output_tokens: 350,
      }),
    });
    const payload = await response.json() as any;
    if (!response.ok) {
      const detail = payload?.error?.message ?? `OpenAI request failed (${response.status})`;
      throw new ServiceUnavailableException(detail);
    }
    const text = payload.output_text ?? payload.output?.flatMap((item: any) => item.content ?? []).filter((part: any) => part.type === "output_text").map((part: any) => part.text).join("\n");
    if (!text) throw new ServiceUnavailableException("The AI provider returned an empty draft. Please try again.");
    return { draft: text, model };
  }
}
