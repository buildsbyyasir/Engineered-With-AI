import { JwtAuthGuard } from "../common/jwt-auth.guard.js";
import { Module } from "@nestjs/common";
import { AiController } from "./ai.controller.js";
import { AiService } from "./ai.service.js";
import { CrmModule } from "../crm/crm.module.js";

@Module({ imports: [CrmModule], controllers: [AiController], providers: [AiService, JwtAuthGuard] })
export class AiModule {}
