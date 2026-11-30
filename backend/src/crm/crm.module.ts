import { JwtAuthGuard } from "../common/jwt-auth.guard.js";
import { Module } from "@nestjs/common";
import { CrmController } from "./crm.controller.js";
import { CrmService } from "./crm.service.js";

@Module({ controllers: [CrmController], providers: [CrmService, JwtAuthGuard], exports: [CrmService] })
export class CrmModule {}
