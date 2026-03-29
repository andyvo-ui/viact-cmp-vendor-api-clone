import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Location } from 'src/database/models/location.model';
import { Company } from 'src/database/models/company.model';
import { WeatherController } from './weather.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Location, Company])],
  controllers: [WeatherController],
})
export class WeatherModule {}
