# Engineered With AI architecture

## Request flow

1. The browser authenticates against `POST /api/auth/register` or `/api/auth/login`.
2. The API signs a short-lived JWT containing the authenticated user ID and organization ID.
3. Protected API routes verify the JWT before accessing CRM data.
4. Services derive `organizationId` from the verified token; they do not accept a tenant ID from the browser.
5. Prisma accesses MySQL through the Prisma ORM 7 MariaDB driver adapter.
6. Dashboard aggregation runs server-side and returns only the authenticated workspace's metrics.

## Domain model

- `Organization` is the tenant boundary.
- `User` belongs to one organization and has an owner/admin/manager/sales-rep role.
- `Company` can have many leads and deals.
- `Lead` belongs to an organization, may link to a company and owner, has a source/status and explainable fit score.
- `Deal` belongs to an organization and can link to a lead, company and owner.
- `Task` belongs to an organization and can link to a lead and an assignee.
- `Activity` records lead/deal/task-related events.

## AI boundary

AI follow-up drafting is an optional server-side integration. The client sends only the lead ID; the API loads that lead within the current tenant before preparing a minimized prompt. OpenAI credentials are read from backend environment variables. The response is shown as a draft, never sent automatically.

## API modules

- `auth`: register, login and current profile
- `crm`: leads, companies, deals and tasks
- `dashboard`: summary metrics and activity
- `ai`: optional follow-up email draft
- `health`: process health check


## Python analytics service

A private FastAPI sidecar in `python-service/` implements the domain calculator and product-specific analytics. The authenticated NestJS API calls it using `PYTHON_SERVICE_URL`; the browser never calls the Python service directly.
