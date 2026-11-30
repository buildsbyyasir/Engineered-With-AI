import { IsEmail, IsEnum, IsOptional, IsString, Length, MaxLength } from "class-validator";
import { LeadSource, LeadStatus } from "../../../generated/prisma/client.js";

export class CreateLeadDto {
  @IsString() @Length(2, 120) name!: string;
  @IsOptional() @IsString() @MaxLength(120) title?: string;
  @IsOptional() @IsEmail() @MaxLength(190) email?: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsEnum(LeadSource) source?: LeadSource;
  @IsOptional() @IsEnum(LeadStatus) status?: LeadStatus;
  @IsOptional() @IsString() companyId?: string;
  @IsOptional() @IsString() @MaxLength(5000) notes?: string;
}
