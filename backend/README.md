# Engineered With AI API

NestJS 12 API with Prisma ORM 7 + MySQL/MariaDB adapter.

## Local setup

1. From the repository root, run `cp backend/.env.example backend/.env` and set a long random `JWT_SECRET`.
2. Start MySQL: `docker compose up -d mysql`.
3. Install workspace dependencies: `npm install`.
4. Generate Prisma Client: `npm run db:generate`.
5. Apply the initial schema: `npm run db:migrate -- --name init`.
6. Seed demo data: `npm run db:seed`.
7. Start the API from the root with `npm run dev:api`.

API base URL: `http://localhost:4000/api`; Swagger docs: `http://localhost:4000/api/docs`.

Demo account: `demo@engineeredwithai.local` / `ChangeMe123!` (change via `DEMO_EMAIL` and `DEMO_PASSWORD` before seeding a shared environment).

## Multi-tenant safeguards

Every CRM query is scoped to the authenticated user's `organizationId`. Related company, lead, and assignee IDs are checked against the same tenant before writes. The JWT contains a subject and organization claim. Never trust an organization ID supplied by a browser request.

## AI follow-up drafts

Set `OPENAI_API_KEY` and `OPENAI_MODEL` in the API environment to enable `POST /api/ai/leads/:id/follow-up-draft`. The key remains server-side. The endpoint drafts text only; it does not send email.
