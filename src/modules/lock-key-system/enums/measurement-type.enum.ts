/**
 * Lock & Key System Measurement Type enumeration
 * Based on CIC 19.2HW-ELK-002 specification
 */
export enum LockKeyMeasurementType {
  GSM_SIGNAL = 'gsmSignal',
  BATTERY = 'battery',
  EVENT = 'event',
  ONLINE_STATUS = 'onlineStatus',
}

/**
 * Human-readable labels for Measurement Types
 */
export const LockKeyMeasurementTypeLabels: Record<LockKeyMeasurementType, string> = {
  [LockKeyMeasurementType.GSM_SIGNAL]: 'GSM Signal Strength',
  [LockKeyMeasurementType.BATTERY]: 'Battery Level',
  [LockKeyMeasurementType.EVENT]: 'Lock Event (open/close)',
  [LockKeyMeasurementType.ONLINE_STATUS]: 'Online Status',
};

