# HTTP API reference

Base path: `/api`. All CRM/dashboard/AI routes require `Authorization: Bearer <accessToken>`.

## Authentication

| Method | Route | Purpose |
|---|---|---|
| POST | `/auth/register` | Create a new workspace owner account |
| POST | `/auth/login` | Sign in and receive an access token |
| GET | `/auth/me` | Resolve the current user and workspace |

## Dashboard

| Method | Route | Purpose |
|---|---|---|
| GET | `/dashboard/summary` | Metrics, pipeline stage totals, recent leads and activity |

## CRM

| Method | Route | Purpose |
|---|---|---|
| GET | `/leads?search=` | List/search workspace leads |
| POST | `/leads` | Create a lead and initial activity event |
| PATCH | `/leads/:id` | Update lead fields/status |
| DELETE | `/leads/:id` | Delete a lead within the current workspace |
| GET | `/companies` | List companies and related counts |
| POST | `/companies` | Create a company |
| GET | `/deals` | List workspace opportunities |
| POST | `/deals` | Create an opportunity and activity event |
| PATCH | `/deals/:id` | Update opportunity fields/stage |
| GET | `/tasks` | List follow-up tasks |
| POST | `/tasks` | Create a task and activity event |
| PATCH | `/tasks/:id` | Update task/status/completion date |

## AI assistant

| Method | Route | Purpose |
|---|---|---|
| POST | `/ai/leads/:id/follow-up-draft` | Generate a follow-up email draft; requires backend OpenAI configuration |

## Operational

| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | Lightweight API health check |
| GET | `/docs` | Swagger UI (served at `/api/docs`) |

Request bodies are validated with DTOs. Organization scoping is applied server-side using verified JWT claims.
