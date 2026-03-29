import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsNumber,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IncidentLogType } from 'src/database/models/incident-log.model';

export class UpdateSafetyTargetItemDto {
  @ApiProperty({ enum: IncidentLogType })
  @IsEnum(IncidentLogType)
  type: IncidentLogType;

  @ApiProperty({ type: Number })
  @IsNumber()
  target_number: number;
}

export class UpdateSafetyTargetsDto {
  @ApiProperty({ type: [UpdateSafetyTargetItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateSafetyTargetItemDto)
  data: UpdateSafetyTargetItemDto[];
}
