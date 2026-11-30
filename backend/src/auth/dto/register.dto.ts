import { IsEmail, IsString, Length, MaxLength } from "class-validator";

export class RegisterDto {
  @IsString() @Length(2, 100) organizationName!: string;
  @IsString() @Length(2, 80) name!: string;
  @IsEmail() @MaxLength(190) email!: string;
  @IsString() @Length(10, 100) password!: string;
}
