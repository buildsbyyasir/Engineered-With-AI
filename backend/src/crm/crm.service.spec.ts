import { BadRequestException } from "@nestjs/common";
import { CrmService } from "./crm.service.js";
import type { AuthenticatedUser } from "../common/user.types.js";

const user: AuthenticatedUser = { id: "user-a", organizationId: "org-a", email: "owner@example.test", name: "Owner", role: "OWNER" };

describe("CrmService tenant boundaries", () => {
  const prisma = {
    lead: { findMany: jest.fn(), findFirst: jest.fn(), create: jest.fn(), update: jest.fn(), deleteMany: jest.fn() },
    company: { findFirst: jest.fn() },
    deal: { findMany: jest.fn(), findFirst: jest.fn(), create: jest.fn(), update: jest.fn(), groupBy: jest.fn(), count: jest.fn(), aggregate: jest.fn() },
    task: { findMany: jest.fn(), findFirst: jest.fn(), create: jest.fn(), update: jest.fn(), count: jest.fn() },
    activity: { create: jest.fn(), findMany: jest.fn() },
    user: { findFirst: jest.fn() },
  };
  const service = new CrmService(prisma as any);
  beforeEach(() => jest.clearAllMocks());

  it("always scopes the lead list to the authenticated organization", async () => {
    prisma.lead.findMany.mockResolvedValue([]);
    await service.listLeads(user);
    expect(prisma.lead.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { organizationId: "org-a" } }));
  });

  it("rejects attaching a company from a different tenant", async () => {
    prisma.company.findFirst.mockResolvedValue(null);
    await expect(service.createLead(user, { name: "Sam Example", companyId: "company-from-org-b" } as any)).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.lead.create).not.toHaveBeenCalled();
    expect(prisma.company.findFirst).toHaveBeenCalledWith({ where: { id: "company-from-org-b", organizationId: "org-a" } });
  });
});
