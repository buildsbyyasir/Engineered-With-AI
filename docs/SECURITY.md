# Security notes and production checklist

Implemented in this MVP:

- Password hashes use bcrypt with a cost factor of 12.
- JWT authentication on CRM, dashboard and AI endpoints.
- Tenant-scoped data access; organization IDs are derived from verified JWT claims.
- Related company, lead and assignee references are checked against the same organization.
- DTO validation rejects unknown fields and invalid input.
- Helmet security headers, explicit CORS origins and global request throttling.
- OpenAI key is backend-only and is never returned to the browser.

Before production:

1. Move access tokens to secure, HttpOnly, SameSite cookies and add a refresh/revocation strategy.
2. Add email verification, password reset, MFA and session/device management.
3. Add role/permission enforcement for destructive and administrative operations (roles are modeled but fine-grained RBAC is not complete yet).
4. Add audit-event coverage for all data changes and a data-retention policy.
5. Add secrets management, TLS, database backups, restore drills and key rotation.
6. Add per-user and per-tenant quotas, stronger abuse controls and observability.
7. Add security testing for authorization boundaries and independent review before customer data is stored.
8. Configure production database TLS and restricted network access.
