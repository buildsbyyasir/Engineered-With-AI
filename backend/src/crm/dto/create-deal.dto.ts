import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, Length, Max, Min } from "class-validator";
import { DealStage } from "../../../generated/prisma/client.js";
export class CreateDealDto {
  @IsString() @Length(2, 160) title!: string;
  @IsNumber() @Min(0) @Max(100000000000) value!: number;
  @IsOptional() @IsString() @Length(3, 3) currency?: string;
  @IsOptional() @IsEnum(DealStage) stage?: DealStage;
  @IsOptional() @IsString() companyId?: string;
  @IsOptional() @IsString() leadId?: string;
  @IsOptional() @IsDateString() expectedCloseAt?: string;
  @IsOptional() @IsString() description?: string;
}
