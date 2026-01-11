import { IsString, IsOptional, IsNumber, IsInt, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AddSoftwareItemDto } from 'src/modules/software/dto/add-software.dto';

/**
 * DTO for SP Vendor API software response data
 */
export class SpVendorSoftwareResponseDataDto {
  @ApiProperty({
    description: 'Total count of software items',
    example: 100,
  })
  @Type(() => Number)
  @IsInt()
  totalCount: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  @Type(() => Number)
  @IsInt()
  pageNum: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
  })
  @Type(() => Number)
  @IsInt()
  pageSize: number;

  @ApiProperty({
    description: 'List of software items',
    type: [AddSoftwareItemDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddSoftwareItemDto)
  list: AddSoftwareItemDto[];
}

/**
 * DTO for SP Vendor API software response
 */
export class SpVendorSoftwareResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
  })
  @Type(() => Number)
  @IsInt()
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
  })
  @IsString()
  msg: string;

  @ApiProperty({
    description: 'Response data',
    type: SpVendorSoftwareResponseDataDto,
  })
  @ValidateNested()
  @Type(() => SpVendorSoftwareResponseDataDto)
  data: SpVendorSoftwareResponseDataDto;
}
