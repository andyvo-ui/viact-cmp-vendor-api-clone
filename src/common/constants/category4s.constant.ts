/**
 * Category 4S Type Codes
 * Based on Appendix A. Category 4S Type Code Table
 */

/**
 * IoT Device Category 4S Type Codes
 */
export const CATEGORY_4S_IOT_DEVICE = {
  SMART_MONITORING_DEVICE: 'smart-monitoring-device',
  TOWER_CRANE: 'tower-crane',
  MOBILE_PLANT_OPERATION: 'mobile-plant-operation',
  AI_MONITORING: 'ai-monitoring',
  CONFINED_SPACE: 'confined-space',
  LOCK_KEY: 'lock-key',
  SCAFFOLD_COUPLER: 'scaffold-coupler',
  MEWP: 'mewp',
  OTHERS: 'others',
} as const;

/**
 * Software Category 4S Type Codes
 */
export const CATEGORY_4S_SOFTWARE = {
  E_PERMIT: 'e-permit',
  DIGITALISED_TRACKING_SYSTEM: 'digitalised-tracking-system',
  VR_TRAINING: 'vr-training',
} as const;

/**
 * All Category 4S Type Codes
 */
export const CATEGORY_4S = {
  ...CATEGORY_4S_IOT_DEVICE,
  ...CATEGORY_4S_SOFTWARE,
} as const;

/**
 * Array of all Category 4S Type Code values
 */
export const CATEGORY_4S_VALUES = Object.values(CATEGORY_4S);

/**
 * Type for Category 4S Type Code values
 */
export type Category4SType = (typeof CATEGORY_4S)[keyof typeof CATEGORY_4S];

/**
 * Type for IoT Device Category 4S Type Code values
 */
export type Category4SIotDeviceType =
  (typeof CATEGORY_4S_IOT_DEVICE)[keyof typeof CATEGORY_4S_IOT_DEVICE];

/**
 * Type for Software Category 4S Type Code values
 */
export type Category4SSoftwareType =
  (typeof CATEGORY_4S_SOFTWARE)[keyof typeof CATEGORY_4S_SOFTWARE];

