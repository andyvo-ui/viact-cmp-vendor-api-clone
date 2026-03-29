import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import {
  TiltSensorController,
  TiltSensorAlertsController,
  VibrationSensorController,
  VibrationSensorAlertsController,
  WaterLevelSensorController,
  WaterLevelSensorAlertsController,
  NoiseSensorController,
  NoiseSensorAlertsController,
} from './sensors.controller';

@Module({
  imports: [AuthModule],
  controllers: [
    TiltSensorController,
    TiltSensorAlertsController,
    VibrationSensorController,
    VibrationSensorAlertsController,
    WaterLevelSensorController,
    WaterLevelSensorAlertsController,
    NoiseSensorController,
    NoiseSensorAlertsController,
  ],
})
export class SensorsModule {}
