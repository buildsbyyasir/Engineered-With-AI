import { IsEmail, IsString, Length } from "class-validator";

export class LoginDto {
  @IsEmail() email!: string;
  @IsString() @Length(10, 100) password!: string;
}
