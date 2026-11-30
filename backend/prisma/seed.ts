import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client.js";
import { hash } from "bcryptjs";
import { randomUUID } from "node:crypto";

const url = new URL(process.env.DATABASE_URL ?? "mysql://engineeredwithai:local_password@localhost:3306/engineeredwithai");
const adapter = new PrismaMariaDb({ host: url.hostname, port: Number(url.port || 3306), user: decodeURIComponent(url.username), password: decodeURIComponent(url.password), database: url.pathname.slice(1), connectionLimit: 5 });
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = process.env.DEMO_EMAIL ?? "demo@engineeredwithai.local";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) { console.log(`Demo account already exists: ${email}`); return; }
  const org = await prisma.organization.create({
    data: { name: "Northstar Growth", slug: `northstar-${randomUUID().slice(0, 6)}`, users: { create: { name: "Alex Morgan", email, passwordHash: await hash(process.env.DEMO_PASSWORD ?? "ChangeMe123!", 12), role: "OWNER" } } },
    include: { users: true },
  });
  const owner = org.users[0];
  const acme = await prisma.company.create({ data: { organizationId: org.id, name: "Acme Analytics", domain: "acme.example", industry: "Software", employeeCount: 120 } });
  const orbit = await prisma.company.create({ data: { organizationId: org.id, name: "Orbit Commerce", domain: "orbit.example", industry: "E-commerce", employeeCount: 45 } });
  const leads = await Promise.all([
    prisma.lead.create({ data: { organizationId: org.id, ownerId: owner.id, companyId: acme.id, name: "Jordan Lee", title: "VP Operations", email: "jordan@acme.example", source: "REFERRAL", status: "QUALIFIED", score: 80, notes: "Interested in reducing manual sales reporting." } }),
    prisma.lead.create({ data: { organizationId: org.id, ownerId: owner.id, companyId: orbit.id, name: "Taylor Reed", title: "Founder", email: "taylor@orbit.example", phone: "+1 555 010 204", source: "LINKEDIN", status: "CONTACTED", score: 70, notes: "Asked for a short product walkthrough." } }),
    prisma.lead.create({ data: { organizationId: org.id, ownerId: owner.id, name: "Casey Brooks", email: "casey@example.com", source: "WEBSITE", status: "NEW", score: 42 } }),
  ]);
  await prisma.deal.createMany({ data: [
    { organizationId: org.id, companyId: acme.id, leadId: leads[0].id, ownerId: owner.id, title: "Sales reporting automation", value: "18500.00", stage: "PROPOSAL", currency: "USD" },
    { organizationId: org.id, companyId: orbit.id, leadId: leads[1].id, ownerId: owner.id, title: "Commerce growth workspace", value: "9200.00", stage: "DISCOVERY", currency: "USD" },
    { organizationId: org.id, leadId: leads[0].id, ownerId: owner.id, title: "Revenue operations pilot", value: "6400.00", stage: "NEGOTIATION", currency: "USD" },
  ] });
  await prisma.task.createMany({ data: [
    { organizationId: org.id, createdById: owner.id, assignedToId: owner.id, leadId: leads[0].id, title: "Send proposal to Jordan", priority: "HIGH", status: "TODO", dueAt: new Date(Date.now() + 86_400_000) },
    { organizationId: org.id, createdById: owner.id, assignedToId: owner.id, leadId: leads[1].id, title: "Schedule product walkthrough", priority: "MEDIUM", status: "IN_PROGRESS", dueAt: new Date(Date.now() + 2 * 86_400_000) },
  ] });
  console.log(`Seeded Engineered With AI. Email: ${email} | Password: ${process.env.DEMO_PASSWORD ?? "ChangeMe123!"}`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => { await prisma.$disconnect(); });
