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

/**
 * Generic message types for IoT devices
 */
export const IOT_MESSAGE_TYPES = {
  DEVICE: 'device',
  MEASUREMENT: 'measurement',
  ALERT: 'alert',
} as const;

export const QUEUE_MESSAGE_PATTERNS = {
  AI_MONITORING_ALERT: 'ai_monitoring.insert.alert',
  AI_MONITORING_ALERT_VIDEO: 'ai_monitoring.insert.alert_video',
  AI_MONITORING_ALERT_HANDLING_STATUS: 'ai_monitoring.insert.alert_handling_status',
  AI_MONITORING_DEVICE: 'ai_monitoring.insert.device',
  AI_MONITORING_MEASUREMENT: 'ai_monitoring.insert.measurement',
  SMART_MONITORING_DEVICE_MEASUREMENT: 'smart_monitoring_device.insert.measurement',
  SMART_MONITORING_DEVICE_ALERT: 'smart_monitoring_device.insert.alert',
  TOWER_CRANE_MEASUREMENT: 'tower_crane.insert.measurement',
  TOWER_CRANE_ALERT: 'tower_crane.insert.alert',
  CONFINED_SPACE_MEASUREMENT: 'confined_space.insert.measurement',
  CONFINED_SPACE_ALERT: 'confined_space.insert.alert',
  LOCK_KEY_MEASUREMENT: 'lock_key.insert.measurement',
  LOCK_KEY_ALERT: 'lock_key.insert.alert',
  SCAFFOLD_COUPLER_MEASUREMENT: 'scaffold_coupler.insert.measurement',
  SCAFFOLD_COUPLER_ALERT: 'scaffold_coupler.insert.alert',
  MOBILE_PLANT_OPERATION_MEASUREMENT: 'mobile_plant_operation.insert.measurement',
  MOBILE_PLANT_OPERATION_ALERT: 'mobile_plant_operation.insert.alert',
  MEWP_ALERT: 'mewp.insert.alert',
  E_PERMIT_ALERT: 'e_permit.insert.alert',
  DIGITALISED_TRACKING_SYSTEM_ALERT: 'digitalised_tracking_system.insert.alert',

  AI_MONITORING_PULL_DEVICE: 'ai_monitoring.pull.device',
  AI_MONITORING_PULL_ALERT: 'ai_monitoring.pull.alert',
  AI_MONITORING_PULL_ALERT_VIDEO: 'ai_monitoring.pull.alert_video',
  AI_MONITORING_PULL_ALERT_HANDLING_STATUS: 'ai_monitoring.pull.alert_handling_status',
  AI_MONITORING_PULL_MEASUREMENT: 'ai_monitoring.pull.measurement',
  SP_VENDOR_PULL_MEASUREMENT: 'sp_vendor.pull.measurement',
  SP_VENDOR_PULL_ALERT: 'sp_vendor.pull.alert',
  UPDATE_DEVICE_LATEST_MEASUREMENTS: 'update_device_latest_measurements',
} as const;
