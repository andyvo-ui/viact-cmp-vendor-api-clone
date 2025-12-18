/**
 * Lock Type enumeration
 * Based on CIC 19.1HW-ELK-001 specification
 */
export enum LockType {
  WIFI_LOCK = 1,
  BLUETOOTH_LOCK = 2,
  FOUR_G_LOCK = 3,
  LORA_LOCK = 4,
  OTHER_LOCK = 5,
}

/**
 * Human-readable labels for Lock Types
 */
export const LockTypeLabels: Record<LockType, string> = {
  [LockType.WIFI_LOCK]: 'WiFi Lock',
  [LockType.BLUETOOTH_LOCK]: 'Bluetooth Lock',
  [LockType.FOUR_G_LOCK]: '4G Lock',
  [LockType.LORA_LOCK]: 'LoRa Lock',
  [LockType.OTHER_LOCK]: 'Other Lock',
};

