/**
 * Lock & Key System Alert Type enumeration
 * Based on CIC 19.3HW-ELK-003 specification
 */
export enum LockKeyAlertType {
  LOW_BATTERY = 1,
  NOT_LOCKED_LONG_TIME = 2,
  LOCK_ROD_ROPE_DAMAGED = 3,
  FAILED_TO_UNLOCK = 4,
  SHELL_DAMAGE = 5,
  LOCK_ROD_DAMAGED = 6,
  COVER_OPENED = 7,
  MOTOR_ABNORMAL = 8,
  OTHERS = 9,
}

/**
 * Human-readable labels for Lock & Key Alert Types
 */
export const LockKeyAlertTypeLabels: Record<LockKeyAlertType, string> = {
  [LockKeyAlertType.LOW_BATTERY]: 'Low Battery Power',
  [LockKeyAlertType.NOT_LOCKED_LONG_TIME]: 'Not Locked for a Long Time',
  [LockKeyAlertType.LOCK_ROD_ROPE_DAMAGED]: 'Lock Rod/Rope Wire Damaged',
  [LockKeyAlertType.FAILED_TO_UNLOCK]: 'Failed to Unlock',
  [LockKeyAlertType.SHELL_DAMAGE]: 'Shell Damage',
  [LockKeyAlertType.LOCK_ROD_DAMAGED]: 'Lock Rod Damaged',
  [LockKeyAlertType.COVER_OPENED]: 'Cover of Main Unit Opened',
  [LockKeyAlertType.MOTOR_ABNORMAL]: 'Motor Abnormality',
  [LockKeyAlertType.OTHERS]: 'Others',
};

