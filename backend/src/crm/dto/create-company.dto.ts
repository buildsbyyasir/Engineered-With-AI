import { IsInt, IsOptional, IsString, Length, Max, Min, MaxLength } from "class-validator";
export class CreateCompanyDto {
  @IsString() @Length(2, 140) name!: string;
  @IsOptional() @IsString() @MaxLength(180) domain?: string;
  @IsOptional() @IsString() @MaxLength(100) industry?: string;
  @IsOptional() @IsInt() @Min(1) @Max(10000000) employeeCount?: number;
  @IsOptional() @IsString() @MaxLength(5000) notes?: string;
}
