import { ApiProperty } from '@nestjs/swagger';
import { PaginationDataResponseDto, PaginationResponseDto } from 'src/common/dto/pagination.response.dto';
import { MewpDeviceResponseDto } from './mewp-device.response.dto';

export class MewpDevicePaginationDataResponseDto extends PaginationDataResponseDto<MewpDeviceResponseDto> {
  @ApiProperty({
    description: 'Items',
    type: () => MewpDeviceResponseDto,
    isArray: true,
  })
  data: MewpDeviceResponseDto[];
}

export class MewpDevicePaginationResponseDto extends PaginationResponseDto<MewpDeviceResponseDto> {
  @ApiProperty({
    description: 'Response data',
    type: () => MewpDevicePaginationDataResponseDto,
  })
  data: MewpDevicePaginationDataResponseDto;
}

