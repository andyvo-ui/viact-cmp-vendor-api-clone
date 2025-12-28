import { IsString, IsNotEmpty, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DevicePropertiesDto } from './base-device-properties.dto';

/**
 * Extended device properties for confined-space
 */
export class ConfinedSpaceDevicePropertiesDto extends DevicePropertiesDto {
  @ApiProperty({
    description: 'Space Name',
    example: 'space 1',
  })
  @IsString()
  @IsNotEmpty()
  spaceName: string;

  @ApiProperty({
    description: 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
    example: 1,
  })
  @IsInt()
  locationType: number;
}
