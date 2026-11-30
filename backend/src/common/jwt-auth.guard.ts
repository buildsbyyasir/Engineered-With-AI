import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { AuthenticatedUser } from "./user.types.js";

type JwtPayload = Omit<AuthenticatedUser, "id"> & { sub: string };

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const header = request.headers.authorization as string | undefined;
    if (!header?.startsWith("Bearer ")) throw new UnauthorizedException("Authentication required");
    try {
      const payload = await this.jwt.verifyAsync<JwtPayload>(header.slice(7));
      if (!payload.sub || !payload.organizationId) throw new Error("Invalid token claims");
      request.user = { id: payload.sub, organizationId: payload.organizationId, email: payload.email, name: payload.name, role: payload.role };
      return true;
    } catch {
      throw new UnauthorizedException("Session is invalid or expired. Please sign in again.");
    }
  }
}
