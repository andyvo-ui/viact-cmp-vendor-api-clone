/**
 * Alert Type enumeration
 * Based on CIC SSSS API specification
 */
export enum AlertType {
  ABNORMAL_BLOOD_PRESSURE = 1,
  ABNORMAL_BODY_TEMPERATURE = 2,
  FALL_DETECTION = 3,
  STANDSTILL_IDLING_DETECTION = 4,
  ABNORMAL_HEARTBEAT = 5,
  WORKER_MISSING = 6,
  LOW_BATTERY = 7,
  CROWD_DENSITY_TOO_HIGH = 8,
  RESTRICTED_AREA_INTRUSION = 9,
  SOS = 10,
  OTHERS = 11,
}

/**
 * Alert Type labels for display
 */
export const AlertTypeLabels: Record<AlertType, string> = {
  [AlertType.ABNORMAL_BLOOD_PRESSURE]: 'Abnormal blood pressure',
  [AlertType.ABNORMAL_BODY_TEMPERATURE]: 'Abnormal body temperature',
  [AlertType.FALL_DETECTION]: 'Fall detection',
  [AlertType.STANDSTILL_IDLING_DETECTION]: 'Standstill/idling detection',
  [AlertType.ABNORMAL_HEARTBEAT]: 'Abnormal heartbeat',
  [AlertType.WORKER_MISSING]: 'Worker missing',
  [AlertType.LOW_BATTERY]: 'Low battery',
  [AlertType.CROWD_DENSITY_TOO_HIGH]: 'Crowd density too high',
  [AlertType.RESTRICTED_AREA_INTRUSION]: 'Restricted Area Intrusion',
  [AlertType.SOS]: 'SOS',
  [AlertType.OTHERS]: 'others',
};

/**
 * Alert types that require alertNum value
 */
export const AlertTypesRequiringNum: AlertType[] = [
  AlertType.ABNORMAL_BLOOD_PRESSURE,
  AlertType.ABNORMAL_BODY_TEMPERATURE,
  AlertType.ABNORMAL_HEARTBEAT,
  AlertType.LOW_BATTERY,
];

