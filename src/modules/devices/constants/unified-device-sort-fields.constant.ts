/**
 * Allowed sort fields for Unified devices queries
 */
export const UNIFIED_DEVICE_SORT_FIELDS = [
  'createdAt',
  'pushTime',
  'deviceName',
  'deviceSn',
] as const;

/**
 * Type for Unified device sort fields
 */
export type UnifiedDeviceSortField = typeof UNIFIED_DEVICE_SORT_FIELDS[number];
