export interface AuthenticatedUser {
  id: string;
  organizationId: string;
  email: string;
  name: string;
  role: "OWNER" | "ADMIN" | "MANAGER" | "SALES_REP";
}
