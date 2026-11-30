import { JwtAuthGuard } from "../common/jwt-auth.guard.js";
import { Module } from "@nestjs/common";
import { CrmModule } from "../crm/crm.module.js";
import { DashboardController } from "./dashboard.controller.js";
@Module({ imports: [CrmModule], controllers: [DashboardController], providers: [JwtAuthGuard] })
export class DashboardModule {}
