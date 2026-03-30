import { IsString, IsBoolean, IsOptional, IsArray, MaxLength } from 'class-validator';

export class UpdateSettingsDto {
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
