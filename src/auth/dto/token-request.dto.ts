import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsIn } from 'class-validator';

export class TokenRequestDto {
  @ApiProperty({
    description: 'OAuth 2.0 grant type',
    example: 'client_credentials',
    enum: ['client_credentials'],
  })
  @IsString()
  @IsNotEmpty()
  @IsIn(['client_credentials'])
  grant_type: string;

  @ApiProperty({
    description: 'OAuth 2.0 client ID',
    example: 'cic_sp1',
  })
  @IsString()
  @IsNotEmpty()
  client_id: string;

  @ApiProperty({
    description: 'OAuth 2.0 client secret',
    example: 'R4a6TmS6gy7u9OucdhJDOvF1dS9LpRzR',
  })
  @IsString()
  @IsNotEmpty()
  client_secret: string;
}
