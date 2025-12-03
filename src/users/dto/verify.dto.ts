import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyDto {
  @ApiProperty({ example: 'verification-token-here' })
  @IsString()
  @IsNotEmpty()
  token: string;
}


