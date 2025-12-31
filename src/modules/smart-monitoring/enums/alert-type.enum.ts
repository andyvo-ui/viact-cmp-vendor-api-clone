/**
 * Alert Type string constants
 * Based on CIC SSSS API specification
 */
export const AlertType = {
  ABNORMAL_BLOOD_PRESSURE: 'abnormal-blood-pressure',
  ABNORMAL_BODY_TEMPERATURE: 'abnormal-body-temperature',
  FALL_DETECTION: 'fall-detection',
  STANDSTILL_IDLING_DETECTION: 'standstill-idling-detection',
  ABNORMAL_HEARTBEAT: 'abnormal-heartbeat',
  WORKER_MISSING: 'worker-missing',
  LOW_BATTERY: 'low-battery',
  CROWD_DENSITY_TOO_HIGH: 'crowd-density-too-high',
  RESTRICTED_AREA_INTRUSION: 'restricted-area-intrusion',
  SOS: 'sos',
  OTHERS: 'others',
} as const;

/**
 * Alert Type labels for display
 */
export const AlertTypeLabels: Record<string, string> = {
  'abnormal-blood-pressure': 'Abnormal blood pressure',
  'abnormal-body-temperature': 'Abnormal body temperature',
  'fall-detection': 'Fall detection',
  'standstill-idling-detection': 'Standstill/idling detection',
  'abnormal-heartbeat': 'Abnormal heartbeat',
  'worker-missing': 'Worker missing',
  'low-battery': 'Low battery',
  'crowd-density-too-high': 'Crowd density too high',
  'restricted-area-intrusion': 'Restricted Area Intrusion',
  'sos': 'SOS',
  'others': 'others',
};

/**
 * Alert types that require alertNum value
 */
export const AlertTypesRequiringNum: string[] = [
  'abnormal-blood-pressure',
  'abnormal-body-temperature',
  'abnormal-heartbeat',
  'low-battery',
];

