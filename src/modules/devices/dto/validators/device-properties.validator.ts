import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { CATEGORY_4S } from 'src/common/constants/category4s.constant';

/**
 * Validator constraint for deviceProperties based on category4S
 */
@ValidatorConstraint({ name: 'isValidDeviceProperties', async: false })
export class IsValidDevicePropertiesConstraint implements ValidatorConstraintInterface {
  validate(deviceProperties: any, args: ValidationArguments): boolean {
    const obj = args.object as any;
    const category4S = obj.category4S;

    if (!category4S || !deviceProperties) {
      return true; // Let other validators handle required checks
    }

    // Base properties required for all IoT devices
    if (!deviceProperties.deviceSn || !deviceProperties.deviceName) {
      return false;
    }

    switch (category4S) {
      case CATEGORY_4S.CONFINED_SPACE:
        return (
          (deviceProperties.spaceName === undefined || typeof deviceProperties.spaceName === 'string') &&
          typeof deviceProperties.locationType === 'number'
        );
      case CATEGORY_4S.LOCK_KEY:
        return (
          typeof deviceProperties.lockType === 'number' &&
          typeof deviceProperties.blnState === 'number' &&
          typeof deviceProperties.locationType === 'number'
        );
      case CATEGORY_4S.SCAFFOLD_COUPLER:
        return (
          typeof deviceProperties.expirationTime === 'string' &&
          typeof deviceProperties.deviceType === 'number' &&
          typeof deviceProperties.direction === 'string'
        );
      case CATEGORY_4S.AI_MONITORING:
      case CATEGORY_4S.TOWER_CRANE:
      case CATEGORY_4S.MOBILE_PLANT_OPERATION:
      case CATEGORY_4S.SMART_MONITORING_DEVICE:
      case CATEGORY_4S.MEWP:
      case CATEGORY_4S.OTHERS:
        // These categories only need base properties
        return true;
      default:
        return true;
    }
  }

  defaultMessage(args: ValidationArguments): string {
    const obj = args.object as any;
    const category4S = obj.category4S;

    switch (category4S) {
      case CATEGORY_4S.CONFINED_SPACE:
        return 'deviceProperties must include locationType for confined-space devices (spaceName is optional)';
      case CATEGORY_4S.LOCK_KEY:
        return 'deviceProperties must include lockType, blnState, and locationType for lock-key devices';
      case CATEGORY_4S.SCAFFOLD_COUPLER:
        return 'deviceProperties must include expirationTime, deviceType, and direction for scaffold-coupler devices';
      default:
        return 'deviceProperties is invalid for the specified category4S';
    }
  }
}

/**
 * Validates deviceProperties based on category4S
 */
export function IsValidDeviceProperties(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidDevicePropertiesConstraint,
    });
  };
}

