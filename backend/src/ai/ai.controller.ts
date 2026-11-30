import { Controller, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/jwt-auth.guard.js";
import { CurrentUser } from "../common/current-user.decorator.js";
import type { AuthenticatedUser } from "../common/user.types.js";
import { AiService } from "./ai.service.js";

@ApiTags("AI Assistant")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("ai")
export class AiController {
  constructor(private readonly ai: AiService) {}
  @Post("leads/:id/follow-up-draft") draft(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) { return this.ai.draftFollowUp(user, id); }
}
