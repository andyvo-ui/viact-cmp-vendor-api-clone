import { IsString, IsOptional, IsNumberString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryLogDto {
  @ApiPropertyOptional({
    description: 'Log type to filter by, e.g. "comment_editing"',
    example: 'comment_editing',
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({
    description: 'Start of date range as epoch milliseconds',
    example: '1700000000000',
  })
  @IsOptional()
  @IsNumberString()
  from?: string;

  @ApiPropertyOptional({
    description: 'End of date range as epoch milliseconds',
    example: '1700086400000',
  })
  @IsOptional()
  @IsNumberString()
  to?: string;

  @ApiPropertyOptional({
    description: 'IANA timezone name or UTC offset string used to display timestamps',
    example: 'Asia/Hong_Kong',
  })
  @IsOptional()
  @IsString()
  timestamp?: string;
}
