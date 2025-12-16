/**
 * Alert Status enumeration
 * Shared across Smart Monitoring and AI Monitoring modules
 * 0 - Unprocessed
 * 1 - Processing
 * 2 - Processed
 */
export enum AlertStatus {
  UNPROCESSED = 0,
  PROCESSING = 1,
  PROCESSED = 2,
}

/**
 * Human-readable labels for Alert Status
 */
export const AlertStatusLabels: Record<AlertStatus, string> = {
  [AlertStatus.UNPROCESSED]: 'Unprocessed',
  [AlertStatus.PROCESSING]: 'Processing',
  [AlertStatus.PROCESSED]: 'Processed',
};

