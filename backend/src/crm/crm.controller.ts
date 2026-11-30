import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/jwt-auth.guard.js";
import { CurrentUser } from "../common/current-user.decorator.js";
import type { AuthenticatedUser } from "../common/user.types.js";
import { CrmService } from "./crm.service.js";
import { CreateLeadDto } from "./dto/create-lead.dto.js";
import { UpdateLeadDto } from "./dto/update-lead.dto.js";
import { CreateCompanyDto } from "./dto/create-company.dto.js";
import { CreateDealDto } from "./dto/create-deal.dto.js";
import { UpdateDealDto } from "./dto/update-deal.dto.js";
import { CreateTaskDto } from "./dto/create-task.dto.js";
import { UpdateTaskDto } from "./dto/update-task.dto.js";

@ApiTags("CRM")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class CrmController {
  constructor(private readonly crm: CrmService) {}

  @Get("leads") leads(@CurrentUser() user: AuthenticatedUser, @Query("search") search?: string) { return this.crm.listLeads(user, search); }
  @Post("leads") createLead(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateLeadDto) { return this.crm.createLead(user, dto); }
  @Patch("leads/:id") updateLead(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string, @Body() dto: UpdateLeadDto) { return this.crm.updateLead(user, id, dto); }
  @Delete("leads/:id") deleteLead(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) { return this.crm.deleteLead(user, id); }

  @Get("companies") companies(@CurrentUser() user: AuthenticatedUser) { return this.crm.listCompanies(user); }
  @Post("companies") createCompany(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateCompanyDto) { return this.crm.createCompany(user, dto); }

  @Get("deals") deals(@CurrentUser() user: AuthenticatedUser) { return this.crm.listDeals(user); }
  @Post("deals") createDeal(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateDealDto) { return this.crm.createDeal(user, dto); }
  @Patch("deals/:id") updateDeal(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string, @Body() dto: UpdateDealDto) { return this.crm.updateDeal(user, id, dto); }

  @Get("tasks") tasks(@CurrentUser() user: AuthenticatedUser) { return this.crm.listTasks(user); }
  @Post("tasks") createTask(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateTaskDto) { return this.crm.createTask(user, dto); }
  @Patch("tasks/:id") updateTask(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string, @Body() dto: UpdateTaskDto) { return this.crm.updateTask(user, id, dto); }
}
