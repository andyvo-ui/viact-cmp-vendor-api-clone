import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  ArrayNotEmpty,
  ArrayUnique,
  IsIn,
} from 'class-validator';
import { ALL_PERMISSIONS, PermissionValue } from '../../common/constants/permissions.constant';

export class CreateThirdPartyKeyPairDto {
  @ApiProperty({
    description: 'Display name for this API key pair',
    example: 'My Integration Key',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'Description of what this key is used for',
    example: 'Used by internal integration service',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Whether the key is active',
    example: true,
    required: false,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;

  @ApiProperty({
    description: 'List of permissions to grant to this key',
    example: ['smartwatch:read', 'smartwatch:create', 'organizations:read'],
    isArray: true,
    enum: ALL_PERMISSIONS,
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsString({ each: true })
  @IsIn(ALL_PERMISSIONS, { each: true })
  permissions: PermissionValue[];
}


