import { IsDateString, IsEnum, IsOptional, IsString, Length } from "class-validator";
import { TaskPriority, TaskStatus } from "../../../generated/prisma/client.js";
export class UpdateTaskDto {
  @IsOptional() @IsString() @Length(2, 180) title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsEnum(TaskPriority) priority?: TaskPriority;
  @IsOptional() @IsEnum(TaskStatus) status?: TaskStatus;
  @IsOptional() @IsDateString() dueAt?: string;
}
