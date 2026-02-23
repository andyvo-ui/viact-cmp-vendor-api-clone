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

/**
 * CMP alert ID prefix per category 4S (e.g. SM.alert-011, TC.alert-002)
 */
export const CATEGORY_4S_TO_CMP_PREFIX: Record<string, string> = {
  [CATEGORY_4S.AI_MONITORING]: 'AM',
  [CATEGORY_4S.SMART_MONITORING_DEVICE]: 'SM',
  [CATEGORY_4S.TOWER_CRANE]: 'TC',
  [CATEGORY_4S.MOBILE_PLANT_OPERATION]: 'MP',
  [CATEGORY_4S.CONFINED_SPACE]: 'CS',
  [CATEGORY_4S.LOCK_KEY]: 'LK',
  [CATEGORY_4S.SCAFFOLD_COUPLER]: 'SC',
  [CATEGORY_4S.MEWP]: 'MW',
  [CATEGORY_4S.OTHERS]: 'OT',
  [CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM]: 'DT',
  [CATEGORY_4S.E_PERMIT]: 'EP',
  [CATEGORY_4S.VR_TRAINING]: 'VR',
} as const;

/**
 * Map CMP prefix to category 4S (reverse of CATEGORY_4S_TO_CMP_PREFIX)
 */
export const CMP_PREFIX_TO_CATEGORY_4S: Record<string, string> = Object.fromEntries(
  Object.entries(CATEGORY_4S_TO_CMP_PREFIX).map(([cat, prefix]) => [prefix, cat]),
);

/**
 * Get category4S from CMP alert ID prefix (e.g. 'SM' -> 'smart-monitoring-device')
 */
export function getCategory4SFromCmpPrefix(prefix: string): string | undefined {
  return CMP_PREFIX_TO_CATEGORY_4S[prefix];
}

/**
 * Get CMP prefix from category4S (e.g. 'smart-monitoring-device' -> 'SM')
 */
export function getCmpPrefixFromCategory4S(category4S: string): string | undefined {
  return CATEGORY_4S_TO_CMP_PREFIX[category4S];
}

