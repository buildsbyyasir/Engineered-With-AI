import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { DealStage, LeadStatus, TaskStatus } from "../../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { AuthenticatedUser } from "../common/user.types.js";
import type { CreateLeadDto } from "./dto/create-lead.dto.js";
import type { UpdateLeadDto } from "./dto/update-lead.dto.js";
import type { CreateCompanyDto } from "./dto/create-company.dto.js";
import type { CreateDealDto } from "./dto/create-deal.dto.js";
import type { UpdateDealDto } from "./dto/update-deal.dto.js";
import type { CreateTaskDto } from "./dto/create-task.dto.js";
import type { UpdateTaskDto } from "./dto/update-task.dto.js";
import { calculateLeadScore } from "./lead-scoring.js";

@Injectable()
export class CrmService {
  constructor(private readonly prisma: PrismaService) {}

  async listLeads(user: AuthenticatedUser, search?: string) {
    const q = search?.trim();
    return this.prisma.lead.findMany({
      where: { organizationId: user.organizationId, ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { title: { contains: q } }] } : {}) },
      include: { company: { select: { id: true, name: true } }, owner: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" }, take: 200,
    });
  }

  async createLead(user: AuthenticatedUser, dto: CreateLeadDto) {
    if (dto.companyId) await this.ensureCompany(user.organizationId, dto.companyId);
    const lead = await this.prisma.lead.create({
      data: { ...dto, organizationId: user.organizationId, ownerId: user.id, score: await this.calculateLeadScore(dto) },
      include: { company: true, owner: { select: { id: true, name: true } } },
    });
    await this.prisma.activity.create({ data: { organizationId: user.organizationId, userId: user.id, leadId: lead.id, type: "NOTE", title: "Lead created", details: `Lead ${lead.name} was added to the workspace.` } });
    return lead;
  }

  async updateLead(user: AuthenticatedUser, id: string, dto: UpdateLeadDto) {
    const existing = await this.prisma.lead.findFirst({ where: { id, organizationId: user.organizationId } });
    if (!existing) throw new NotFoundException("Lead not found");
    if (dto.companyId) await this.ensureCompany(user.organizationId, dto.companyId);
    const merged = { ...existing, ...dto };
    const scoringChanged = dto.email !== undefined || dto.phone !== undefined || dto.title !== undefined || dto.companyId !== undefined || dto.source !== undefined;
    const score = scoringChanged ? await this.calculateLeadScore(merged) : undefined;
    const updated = await this.prisma.lead.update({ where: { id }, data: { ...dto, ...(score !== undefined ? { score } : {}) }, include: { company: true, owner: { select: { id: true, name: true } } } });
    if (dto.status && dto.status !== existing.status) await this.prisma.activity.create({ data: { organizationId: user.organizationId, userId: user.id, leadId: id, type: "STATUS_CHANGE", title: "Lead status updated", details: `${existing.status} → ${dto.status}` } });
    return updated;
  }

  async deleteLead(user: AuthenticatedUser, id: string) {
    const result = await this.prisma.lead.deleteMany({ where: { id, organizationId: user.organizationId } });
    if (!result.count) throw new NotFoundException("Lead not found");
    return { success: true };
  }

  async listCompanies(user: AuthenticatedUser) {
    return this.prisma.company.findMany({ where: { organizationId: user.organizationId }, orderBy: { name: "asc" }, take: 200, include: { _count: { select: { leads: true, deals: true } } } });
  }

  async createCompany(user: AuthenticatedUser, dto: CreateCompanyDto) {
    const name = dto.name.trim();
    const existing = await this.prisma.company.findFirst({ where: { organizationId: user.organizationId, name } });
    if (existing) throw new BadRequestException("A company with this name already exists in this workspace");
    return this.prisma.company.create({ data: { ...dto, name, organizationId: user.organizationId } });
  }

  async listDeals(user: AuthenticatedUser) {
    return this.prisma.deal.findMany({ where: { organizationId: user.organizationId }, include: { company: { select: { id: true, name: true } }, lead: { select: { id: true, name: true } }, owner: { select: { id: true, name: true } } }, orderBy: { updatedAt: "desc" }, take: 200 });
  }

  async createDeal(user: AuthenticatedUser, dto: CreateDealDto) {
    if (dto.companyId) await this.ensureCompany(user.organizationId, dto.companyId);
    if (dto.leadId) await this.ensureLead(user.organizationId, dto.leadId);
    const deal = await this.prisma.deal.create({
      data: { ...dto, organizationId: user.organizationId, ownerId: user.id, value: dto.value, currency: dto.currency?.toUpperCase() ?? "USD", expectedCloseAt: dto.expectedCloseAt ? new Date(dto.expectedCloseAt) : undefined },
      include: { company: true, lead: true },
    });
    await this.prisma.activity.create({ data: { organizationId: user.organizationId, userId: user.id, dealId: deal.id, leadId: dto.leadId, type: "DEAL_CREATED", title: "Deal created", details: deal.title } });
    return deal;
  }

  async updateDeal(user: AuthenticatedUser, id: string, dto: UpdateDealDto) {
    const existing = await this.prisma.deal.findFirst({ where: { id, organizationId: user.organizationId } });
    if (!existing) throw new NotFoundException("Deal not found");
    if (dto.companyId) await this.ensureCompany(user.organizationId, dto.companyId);
    if (dto.leadId) await this.ensureLead(user.organizationId, dto.leadId);
    return this.prisma.deal.update({ where: { id }, data: { ...dto, value: dto.value, expectedCloseAt: dto.expectedCloseAt ? new Date(dto.expectedCloseAt) : undefined, currency: dto.currency?.toUpperCase() }, include: { company: true, lead: true } });
  }

  async listTasks(user: AuthenticatedUser) {
    return this.prisma.task.findMany({ where: { organizationId: user.organizationId }, include: { lead: { select: { id: true, name: true } }, assignee: { select: { id: true, name: true } } }, orderBy: [{ status: "asc" }, { dueAt: "asc" }, { createdAt: "desc" }], take: 250 });
  }

  async createTask(user: AuthenticatedUser, dto: CreateTaskDto) {
    if (dto.leadId) await this.ensureLead(user.organizationId, dto.leadId);
    if (dto.assignedToId) await this.ensureUser(user.organizationId, dto.assignedToId);
    const task = await this.prisma.task.create({ data: { ...dto, organizationId: user.organizationId, createdById: user.id, assignedToId: dto.assignedToId ?? user.id, dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined }, include: { lead: true, assignee: true } });
    await this.prisma.activity.create({ data: { organizationId: user.organizationId, userId: user.id, leadId: dto.leadId, type: "TASK_CREATED", title: "Task created", details: task.title } });
    return task;
  }

  async updateTask(user: AuthenticatedUser, id: string, dto: UpdateTaskDto) {
    const existing = await this.prisma.task.findFirst({ where: { id, organizationId: user.organizationId } });
    if (!existing) throw new NotFoundException("Task not found");
    return this.prisma.task.update({ where: { id }, data: { ...dto, dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined, completedAt: dto.status === TaskStatus.DONE ? new Date() : dto.status ? null : undefined }, include: { lead: true, assignee: true } });
  }

  async getLeadForAi(user: AuthenticatedUser, id: string) {
    const lead = await this.prisma.lead.findFirst({ where: { id, organizationId: user.organizationId }, include: { company: true } });
    if (!lead) throw new NotFoundException("Lead not found");
    return lead;
  }

  async dashboard(user: AuthenticatedUser) {
    const [leadCount, newLeadCount, dealCount, openDealValue, taskCount, overdueTaskCount, recentLeads, pipeline, recentActivities] = await Promise.all([
      this.prisma.lead.count({ where: { organizationId: user.organizationId } }),
      this.prisma.lead.count({ where: { organizationId: user.organizationId, status: LeadStatus.NEW } }),
      this.prisma.deal.count({ where: { organizationId: user.organizationId, stage: { notIn: [DealStage.WON, DealStage.LOST] } } }),
      this.prisma.deal.aggregate({ where: { organizationId: user.organizationId, stage: { notIn: [DealStage.WON, DealStage.LOST] } }, _sum: { value: true } }),
      this.prisma.task.count({ where: { organizationId: user.organizationId, status: { not: TaskStatus.DONE } } }),
      this.prisma.task.count({ where: { organizationId: user.organizationId, status: { not: TaskStatus.DONE }, dueAt: { lt: new Date() } } }),
      this.prisma.lead.findMany({ where: { organizationId: user.organizationId }, include: { company: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 6 }),
      this.prisma.deal.groupBy({ by: ["stage"], where: { organizationId: user.organizationId }, _sum: { value: true }, _count: { _all: true } }),
      this.prisma.activity.findMany({ where: { organizationId: user.organizationId }, include: { user: { select: { name: true } }, lead: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 6 }),
    ]);
    return {
      metrics: { leadCount, newLeadCount, dealCount, openDealValue: Number(openDealValue._sum.value ?? 0), taskCount, overdueTaskCount },
      recentLeads, pipeline: pipeline.map((item) => ({ stage: item.stage, total: Number(item._sum.value ?? 0), count: item._count._all })),
      recentActivities,
    };
  }

  private async calculateLeadScore(input: { email?: string | null; phone?: string | null; title?: string | null; companyId?: string | null; source?: string }) {
    const baseUrl = (process.env.PYTHON_SERVICE_URL ?? "http://127.0.0.1:8101").replace(/\/$/, "");
    try {
      const response = await fetch(`${baseUrl}/api/v1/tools/execute`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ tool: "lead_score", input }), signal: AbortSignal.timeout(10_000),
      });
      const payload = await response.json().catch(() => ({})) as { result?: { score?: number }; detail?: string };
      if (!response.ok || typeof payload.result?.score !== "number") throw new Error(payload.detail ?? "Python lead scoring failed.");
      return payload.result.score;
    } catch {
      if (process.env.NODE_ENV === "production") throw new BadRequestException("Lead scoring service is unavailable. Please retry or contact the workspace administrator.");
      // Local development fallback keeps basic CRM creation usable while the sidecar is starting.
      return calculateLeadScore(input);
    }
  }

  private async ensureCompany(organizationId: string, id: string) {
    const row = await this.prisma.company.findFirst({ where: { id, organizationId } });
    if (!row) throw new BadRequestException("Selected company does not belong to this workspace");
  }
  private async ensureLead(organizationId: string, id: string) {
    const row = await this.prisma.lead.findFirst({ where: { id, organizationId } });
    if (!row) throw new BadRequestException("Selected lead does not belong to this workspace");
  }
  private async ensureUser(organizationId: string, id: string) {
    const row = await this.prisma.user.findFirst({ where: { id, organizationId, isActive: true } });
    if (!row) throw new BadRequestException("Selected assignee does not belong to this workspace");
  }
}
