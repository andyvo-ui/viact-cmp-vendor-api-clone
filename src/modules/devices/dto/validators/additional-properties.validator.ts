import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { CATEGORY_4S } from 'src/common/constants/category4s.constant';

/**
 * Validator constraint for additionalProperties based on category4S
 */
@ValidatorConstraint({ name: 'isValidAdditionalProperties', async: false })
export class IsValidAdditionalPropertiesConstraint
  implements ValidatorConstraintInterface
{
  validate(additionalProperties: any, args: ValidationArguments): boolean {
    const obj = args.object as any;
    const category4S = obj.category4S;

    if (!category4S || !additionalProperties) {
      return true; // Let other validators handle required checks
    }

    switch (category4S) {
      case CATEGORY_4S.SMART_MONITORING_DEVICE:
        // smart-monitoring-device can have imageUrl, zoneId, coordinateSystem
        // All fields are optional, so just check types if present
        return (
          (additionalProperties.imageUrl === undefined ||
            typeof additionalProperties.imageUrl === 'string') &&
          (additionalProperties.zoneId === undefined ||
            typeof additionalProperties.zoneId === 'string') &&
          (additionalProperties.coordinateSystem === undefined ||
            typeof additionalProperties.coordinateSystem === 'string')
        );
      case CATEGORY_4S.TOWER_CRANE:
        // tower-crane can have zoneId, coordinateSystem
        // All fields are optional, so just check types if present
        return (
          (additionalProperties.zoneId === undefined ||
            typeof additionalProperties.zoneId === 'string') &&
          (additionalProperties.coordinateSystem === undefined ||
            typeof additionalProperties.coordinateSystem === 'string')
        );
      case CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM:
        // digitalized-tracking-system can have qrCode, size, operationManual
        // All other fields are optional, so just check types if present
        return (
          (additionalProperties.qrCode === undefined ||
            typeof additionalProperties.qrCode === 'string') &&
          (additionalProperties.size === undefined ||
            typeof additionalProperties.size === 'string') &&
          (additionalProperties.operationManual === undefined ||
            typeof additionalProperties.operationManual === 'string')
        );
      default:
        // For other categories, use base AdditionalPropertiesDto structure
        // All fields are optional, so validation passes if structure is valid
        return true;
    }
  }

  defaultMessage(args: ValidationArguments): string {
    const obj = args.object as any;
    const category4S = obj.category4S;

    switch (category4S) {
      case CATEGORY_4S.SMART_MONITORING_DEVICE:
        return 'additionalProperties for smart-monitoring-device must have valid imageUrl, zoneId, and coordinateSystem fields (all optional)';
      case CATEGORY_4S.TOWER_CRANE:
        return 'additionalProperties for tower-crane must have valid zoneId and coordinateSystem fields (all optional)';
      case CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM:
        return 'additionalProperties for digitalized-tracking-system must have valid qrCode, size, and operationManual fields (all optional)';
      default:
        return 'additionalProperties is invalid for the specified category4S';
    }
  }
}

/**
 * Validates additionalProperties based on category4S
 */
export function IsValidAdditionalProperties(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidAdditionalPropertiesConstraint,
    });
  };
}

