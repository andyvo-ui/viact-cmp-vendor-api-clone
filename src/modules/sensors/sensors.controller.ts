import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';

function makeStubSensorController(route: string, alertRoute: string) {
  @Controller(route)
  @UseGuards(UmsAuthGuard)
  @RawResponse()
  class SensorDevicesController {
    @Get()
    findAll(@AuthUser() _user: AuthUserType, @Query() _query: any) {
      return { rows: [], count: 0 };
    }

    @Get(':id')
    findOne(@Param('id') _id: string) {
      return null;
    }

    @Post()
    create(@AuthUser() _user: AuthUserType, @Body() _body: any) {
      return {};
    }

    @Put(':id')
    update(@Param('id') _id: string, @Body() _body: any) {
      return [1];
    }

    @Delete(':id')
    remove(@Param('id') _id: string) {
      return { deleted: true };
    }
  }

  @Controller(alertRoute)
  @UseGuards(UmsAuthGuard)
  @RawResponse()
  class SensorAlertsController {
    @Get('alerts')
    getAlerts(@AuthUser() _user: AuthUserType, @Query() _query: any) {
      return { rows: [], count: 0 };
    }
  }

  return { SensorDevicesController, SensorAlertsController };
}

const {
  SensorDevicesController: TiltDevicesCtrl,
  SensorAlertsController: TiltAlertsCtrl,
} = makeStubSensorController('tilt-sensor-devices', 'tilt-sensor-charts');

const {
  SensorDevicesController: VibrationDevicesCtrl,
  SensorAlertsController: VibrationAlertsCtrl,
} = makeStubSensorController('vibration-sensor-devices', 'vibration-sensor-charts');

const {
  SensorDevicesController: WaterLevelDevicesCtrl,
  SensorAlertsController: WaterLevelAlertsCtrl,
} = makeStubSensorController('water-level-devices', 'water-level-charts');

const {
  SensorDevicesController: NoiseDevicesCtrl,
  SensorAlertsController: NoiseAlertsCtrl,
} = makeStubSensorController('noise-sensor-devices', 'noise-sensor-charts');

export const TiltSensorController = TiltDevicesCtrl;
export const TiltSensorAlertsController = TiltAlertsCtrl;
export const VibrationSensorController = VibrationDevicesCtrl;
export const VibrationSensorAlertsController = VibrationAlertsCtrl;
export const WaterLevelSensorController = WaterLevelDevicesCtrl;
export const WaterLevelSensorAlertsController = WaterLevelAlertsCtrl;
export const NoiseSensorController = NoiseDevicesCtrl;
export const NoiseSensorAlertsController = NoiseAlertsCtrl;
