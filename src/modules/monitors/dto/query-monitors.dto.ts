import { IsOptional, IsString } from 'class-validator';

export class QueryMonitorsDto {
  @IsOptional()
  @IsString()
  company_code?: string;

  @IsOptional()
  @IsString()
  orderBy?: string;

  @IsOptional()
  @IsString()
  attributes?: string;

  @IsOptional()
  @IsString()
  engines?: string;

  @IsOptional()
  @IsString()
  text_search?: string;
}
