import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { randomUUID } from "node:crypto";
import { hash, compare } from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service.js";
import type { RegisterDto } from "./dto/register.dto.js";
import type { LoginDto } from "./dto/login.dto.js";

const publicUser = (user: any) => ({ id: user.id, name: user.name, email: user.email, role: user.role, organizationId: user.organizationId, organizationName: user.organization?.name });

function makeSlug(name: string) {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 45) || "workspace";
  return `${base}-${randomUUID().slice(0, 6)}`;
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException("An account with this email already exists");
    const passwordHash = await hash(dto.password, 12);
    const organization = await this.prisma.organization.create({
      data: {
        name: dto.organizationName.trim(),
        slug: makeSlug(dto.organizationName),
        users: { create: { name: dto.name.trim(), email, passwordHash, role: "OWNER" } },
      },
      include: { users: true },
    });
    return this.createSession(organization.users[0], organization.name);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase().trim() }, include: { organization: true } });
    if (!user || !user.isActive || !(await compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException("Email or password is incorrect");
    }
    return this.createSession(user, user.organization.name);
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, include: { organization: true } });
    if (!user || !user.isActive) throw new UnauthorizedException("Account is unavailable");
    return publicUser(user);
  }

  private async createSession(user: any, organizationName: string) {
    const accessToken = await this.jwt.signAsync({
      sub: user.id, organizationId: user.organizationId, email: user.email, name: user.name, role: user.role,
    });
    return { accessToken, user: publicUser({ ...user, organization: { name: organizationName } }) };
  }
}
