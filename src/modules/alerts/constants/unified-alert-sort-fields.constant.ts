/**
 * Allowed sort fields for Unified alerts queries
 */
export const UNIFIED_ALERT_SORT_FIELDS = [
  'deviceSn',
  'alertId',
  'alertLevel',
  'alertStatus',
  'alertTime',
  'alertType',
] as const;

/**
 * Type for Unified alert sort fields
 */
export type UnifiedAlertSortField = typeof UNIFIED_ALERT_SORT_FIELDS[number];
