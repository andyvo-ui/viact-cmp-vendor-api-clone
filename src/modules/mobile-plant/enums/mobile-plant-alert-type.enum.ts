/**
 * Mobile Plant Alert Types
 * Custom alert types for mobile plant proximity warnings
 */
export enum MobilePlantAlertType {
  TOO_CLOSE_DISTANCE = 1,
  DIRECTLY_IN_FRONT_APPROACH = 2,
  DIRECTLY_BEHIND_APPROACH = 3,
  DIRECTLY_TO_THE_RIGHT_APPROACH = 4,
  DIRECTLY_TO_THE_LEFT_APPROACH = 5,
  UPPER_RIGHT_APPROACH = 6,
  LOWER_RIGHT_APPROACH = 7,
  UPPER_LEFT_APPROACH = 8,
  LOWER_LEFT_APPROACH = 9,
}

/**
 * Human-readable labels for Mobile Plant Alert Types
 */
export const MobilePlantAlertTypeLabels: Record<MobilePlantAlertType, string> = {
  [MobilePlantAlertType.TOO_CLOSE_DISTANCE]: 'Too close distance warning',
  [MobilePlantAlertType.DIRECTLY_IN_FRONT_APPROACH]: 'Directly in front approach warning',
  [MobilePlantAlertType.DIRECTLY_BEHIND_APPROACH]: 'Directly behind approach warning',
  [MobilePlantAlertType.DIRECTLY_TO_THE_RIGHT_APPROACH]: 'Directly to the right approach warning',
  [MobilePlantAlertType.DIRECTLY_TO_THE_LEFT_APPROACH]: 'Directly to the left approach warning',
  [MobilePlantAlertType.UPPER_RIGHT_APPROACH]: 'Upper right approach warning',
  [MobilePlantAlertType.LOWER_RIGHT_APPROACH]: 'Lower right approach warning',
  [MobilePlantAlertType.UPPER_LEFT_APPROACH]: 'Upper left approach warning',
  [MobilePlantAlertType.LOWER_LEFT_APPROACH]: 'Lower left approach warning',
};


