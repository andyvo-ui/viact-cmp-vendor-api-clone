import { IsString, IsNotEmpty, IsArray, ArrayMinSize } from 'class-validator';

export class AssignDevicesToGroupDto {
  @IsString()
  @IsNotEmpty()
  group_id: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  device_sns: string[];  // Serial numbers without SM. prefix
}
