import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Address DTO for organization location details
 */
export class AddressDto {
  @ApiProperty({
    description: 'Country name',
    example: 'China',
    required: false,
  })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiProperty({
    description: 'Province or state name',
    example: 'Guangdong',
    required: false,
  })
  @IsString()
  @IsOptional()
  province?: string;

  @ApiProperty({
    description: 'City name',
    example: 'Shenzhen',
    required: false,
  })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiProperty({
    description: 'District or area name',
    example: 'Nanshan',
    required: false,
  })
  @IsString()
  @IsOptional()
  district?: string;

  @ApiProperty({
    description: 'Street address',
    example: '123 Tech Park Road',
    required: false,
  })
  @IsString()
  @IsOptional()
  street?: string;

  @ApiProperty({
    description: 'Postal or ZIP code',
    example: '518000',
    required: false,
  })
  @IsString()
  @IsOptional()
  postalCode?: string;

  @ApiProperty({
    description: 'Full formatted address',
    example: '123 Tech Park Road, Nanshan District, Shenzhen, Guangdong, China',
    required: false,
  })
  @IsString()
  @IsOptional()
  fullAddress?: string;
}

