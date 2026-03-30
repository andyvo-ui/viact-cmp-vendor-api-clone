import { IsString, IsNotEmpty, IsBoolean, IsOptional, IsArray, IsEmail, MaxLength } from 'class-validator';

export class CreateSettingsDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  company_code: string;

  @IsBoolean()
  @IsOptional()
  alert_email?: boolean;

  @IsBoolean()
  @IsOptional()
  alert_telegram?: boolean;

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  emails?: string[];

  @IsString()
  @IsOptional()
  @MaxLength(255)
  telegram_channel?: string;
}
