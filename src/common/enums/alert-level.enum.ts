/**
 * Alert Level enumeration
 * Shared across all monitoring modules
 * 0 - Notification (Low)
 * 1 - Major (Medium)
 * 2 - Critical (High)
 */
export enum AlertLevel {
  NOTIFICATION = 0,
  MAJOR = 1,
  CRITICAL = 2,
}

/**
 * Human-readable labels for Alert Level
 */
export const AlertLevelLabels: Record<AlertLevel, string> = {
  [AlertLevel.NOTIFICATION]: 'Notification',
  [AlertLevel.MAJOR]: 'Major',
  [AlertLevel.CRITICAL]: 'Critical',
};

/**
 * Alert Level descriptions
 */
export const AlertLevelDescriptions: Record<AlertLevel, string> = {
  [AlertLevel.NOTIFICATION]: 'Informational alert - Low priority',
  [AlertLevel.MAJOR]: 'Important alert requiring attention - Medium priority',
  [AlertLevel.CRITICAL]: 'Urgent alert requiring immediate action - High priority',
};

