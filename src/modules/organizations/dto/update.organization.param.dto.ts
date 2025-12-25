import { PartialType } from '@nestjs/swagger';
import { CreateOrganizationDto } from './create.organization.param.dto';

/**
 * DTO for updating an existing organization/site
 * All fields are optional for partial updates
 */
export class UpdateOrganizationDto extends PartialType(CreateOrganizationDto) {}

