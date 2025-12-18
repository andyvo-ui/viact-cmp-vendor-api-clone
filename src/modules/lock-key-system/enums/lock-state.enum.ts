/**
 * Lock State enumeration
 * Based on CIC 19.1HW-ELK-001 specification
 */
export enum LockState {
  BINDING = 1,
  DISABLED = 2,
  IDLE = 3,
}

/**
 * Human-readable labels for Lock States
 */
export const LockStateLabels: Record<LockState, string> = {
  [LockState.BINDING]: 'Binding in progress (Normal use)',
  [LockState.DISABLED]: 'Disabled',
  [LockState.IDLE]: 'Idle (Available)',
};

/**
 * Lock State descriptions for documentation
 */
export const LockStateDescriptions: Record<LockState, string> = {
  [LockState.BINDING]: 'Indicates that the device is in normal use',
  [LockState.DISABLED]: 'Indicates that the device is disabled',
  [LockState.IDLE]: 'Indicates that the device is available and idle',
};

