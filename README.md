# Engineered With AI — AI-assisted Sales CRM

Engineered With AI is a multi-tenant sales workspace for small teams. It brings lead capture, company records, a visual deal pipeline, follow-up tasks, activity history, explainable lead-fit scoring, and optional AI-assisted email drafting into one product.

> **Project status:** Functional portfolio MVP. It is not presented as a fully hardened, commercially operated enterprise SaaS. See `docs/ROADMAP.md` for the remaining production work.

## Product modules

- **Workspace accounts:** register and sign in; each new account receives an isolated organization.
- **Leads:** create, search, update status, delete, attach a company, add notes, and see an explainable 0–100 fit score.
- **Companies:** maintain company records and see their linked lead/deal counts.
- **Deals:** create opportunities, track USD value, move between discovery, qualification, proposal, negotiation, won, and lost stages.
- **Tasks:** create follow-ups, assign within a workspace, set due dates and priority, and mark work complete.
- **Dashboard:** lead totals, open opportunities, pipeline value, overdue tasks, recent leads, pipeline breakdown, and activity feed.
- **AI follow-up drafting:** optional OpenAI Responses API integration. It drafts text only; it does not send email. API credentials remain on the backend.
- **Sales workspace:** a deliberate, original workflow and interface; the project is not a copy of the reference sites.
- **API documentation:** Swagger UI at `/api/docs`.

## Stack

- Frontend: Next.js 16, React 19, TypeScript, responsive CSS, Lucide icons.
- Backend: NestJS 12, TypeScript, JWT, class-validator, Helmet, Swagger, throttling.
- Data: MySQL 8, Prisma ORM 7 with the MariaDB driver adapter.
- Quality: Jest unit/service tests, GitHub Actions build and test workflow.

## Requirements

- Node.js 22.18+ recommended for the pinned Prisma toolchain.
- npm 10+
- Docker Desktop or a local MySQL 8-compatible database.

## Run locally

1. **Install dependencies** from the repository root:

   ```bash
   npm install
   ```

2. **Create backend environment file:** copy `backend/.env.example` to `backend/.env`. Set a unique `JWT_SECRET` (at least 32 random characters).

3. **Create frontend environment file:** copy `frontend/.env.example` to `frontend/.env.local`.

4. **Start MySQL** (Docker required):

   ```bash
   docker compose up -d mysql python python
   ```

   The local-only database is `engineeredwithai`, username `engineeredwithai`, password `local_password`. Change these values before using any shared or hosted environment.

5. **Generate Prisma Client and apply the included migration:**

   ```bash
   npm run db:generate
   npm run db:migrate
   ```

6. **Load demonstration records:**

   ```bash
   npm run db:seed
   ```

   Demo login: `demo@engineeredwithai.local` / `ChangeMe123!`. This is for local demonstration only; change it before exposing a development environment to anyone else.

7. **Start the frontend and API together:**

   ```bash
   npm run dev
   ```

   - Web app: `http://localhost:3000`
   - API: `http://localhost:4000/api`
   - Swagger: `http://localhost:4000/api/docs`
   - Health: `http://localhost:4000/api/health`

If you are not using Docker, point `DATABASE_URL` to your own MySQL/MariaDB database and keep the database name and credentials private.

## Optional AI drafting

Set both `OPENAI_API_KEY` and `OPENAI_MODEL` in `backend/.env`. The key must never be placed in the frontend environment or committed to Git. The feature is available from the sparkle action on a lead; the result is an editable draft, not an automated send.

## Useful commands

```bash
npm run dev          # frontend + backend
npm run build        # build both apps
npm test             # backend unit/service tests
npm run db:generate  # regenerate Prisma client
npm run db:migrate   # apply / create migrations
npm run db:seed      # insert local demo data
```

## Tenant isolation model

The authenticated user token carries a user subject and organization claim. CRM reads and writes are scoped by the organization claim extracted from the verified token; browser-provided organization IDs are not accepted. Company, lead, and assignee references are checked against the same organization before linking. Tests cover tenant-scoped lead listing and rejection of a cross-tenant company reference.

This is a portfolio MVP security baseline, not a substitute for an independent security review. See `docs/SECURITY.md` before production use.

## Publish to GitHub

Create an empty GitHub repository named `Engineered With AI` under your account (do not add a README or license during creation), then run:

```bash
bash scripts/push-to-github.sh https://github.com/YOUR_USERNAME/Engineered With AI.git
```

GitHub authentication is handled by your local Git credential manager. Never place a GitHub token in the script or commit it to this repository.

## Repository layout

```text
Engineered With AI/
├── backend/       # NestJS API, Prisma schema/migration, seed and tests
├── frontend/      # Next.js web application
├── docs/          # architecture, security and roadmap
├── docker-compose.yml
└── package.json   # npm workspaces and root scripts
```

## License

MIT. See `LICENSE`.

## Python analytics service

Lead scoring is calculated by the private FastAPI sidecar in `python-service/`. NestJS remains responsible for authentication and tenant isolation.

## Reference and independence

Reference product: https://engineeredwithai.net/. This repository is an independent portfolio implementation of similar problem areas and workflows. It is not affiliated with, endorsed by, or a copy of the reference company. No proprietary source code, logo, or private assets are included.
