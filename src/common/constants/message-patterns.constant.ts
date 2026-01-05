/**
 * Message types for AI Monitoring messages
 */
export const AI_MONITORING_MESSAGE_TYPES = {
  ALERT: 'alert',
  ALERT_VIDEO: 'alert_video',
  ALERT_HANDLING_STATUS: 'alert_handling_status',
  DEVICE: 'device',
  MEASUREMENT: 'measurement',
} as const;

export const QUEUE_MESSAGE_PATTERNS = {
  AI_MONITORING_ALERT: 'ai_monitoring.insert.alert',
  AI_MONITORING_ALERT_VIDEO: 'ai_monitoring.insert.alert_video',
  AI_MONITORING_ALERT_HANDLING_STATUS: 'ai_monitoring.insert.alert_handling_status',
  AI_MONITORING_DEVICE: 'ai_monitoring.insert.device',
  AI_MONITORING_MEASUREMENT: 'ai_monitoring.insert.measurement',

  AI_MONITORING_PULL_DEVICE: 'ai_monitoring.pull.device',
  AI_MONITORING_PULL_ALERT: 'ai_monitoring.pull.alert',
  AI_MONITORING_PULL_ALERT_VIDEO: 'ai_monitoring.pull.alert_video',
  AI_MONITORING_PULL_ALERT_HANDLING_STATUS: 'ai_monitoring.pull.alert_handling_status',
  AI_MONITORING_PULL_MEASUREMENT: 'ai_monitoring.pull.measurement',
} as const;
