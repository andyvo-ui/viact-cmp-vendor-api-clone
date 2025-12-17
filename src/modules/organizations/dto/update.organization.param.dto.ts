import { PartialType } from '@nestjs/swagger';
import { CreateOrganizationDto } from './create.organization.param.dto';
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for updating an existing organization/site
 * All fields are optional for partial updates
 */
export class UpdateOrganizationDto extends PartialType(CreateOrganizationDto) {
  @ApiProperty({
    description: 'Internal system key cannot be updated',
    required: false,
  })
  @IsString()
  @IsOptional()
  siteId?: never; // Prevent updating the primary key
}

