import { IsNumber, IsOptional } from 'class-validator';

export class UpdateCoordsDto {
  @IsNumber()
  lat: number;

  @IsNumber()
  lng: number;

  @IsNumber()
  @IsOptional()
  accuracy?: number;
}
