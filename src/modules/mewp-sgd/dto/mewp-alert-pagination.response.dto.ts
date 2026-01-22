import { ApiProperty } from '@nestjs/swagger';
import { PaginationDataResponseDto, PaginationResponseDto } from 'src/common/dto/pagination.response.dto';
import { MewpAlertResponseDto } from './mewp-alert.response.dto';

export class MewpAlertPaginationDataResponseDto extends PaginationDataResponseDto<MewpAlertResponseDto> {
  @ApiProperty({
    description: 'Items',
    type: () => MewpAlertResponseDto,
    isArray: true,
  })
  data: MewpAlertResponseDto[];
}

export class MewpAlertPaginationResponseDto extends PaginationResponseDto<MewpAlertResponseDto> {
  @ApiProperty({
    description: 'Response data',
    type: () => MewpAlertPaginationDataResponseDto,
  })
  data: MewpAlertPaginationDataResponseDto;
}

