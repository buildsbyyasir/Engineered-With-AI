import { IsDateString, IsEnum, IsOptional, IsString, Length, MaxLength } from "class-validator";
import { TaskPriority } from "../../../generated/prisma/client.js";
export class CreateTaskDto {
  @IsString() @Length(2, 180) title!: string;
  @IsOptional() @IsString() @MaxLength(3000) description?: string;
  @IsOptional() @IsEnum(TaskPriority) priority?: TaskPriority;
  @IsOptional() @IsDateString() dueAt?: string;
  @IsOptional() @IsString() leadId?: string;
  @IsOptional() @IsString() assignedToId?: string;
}
