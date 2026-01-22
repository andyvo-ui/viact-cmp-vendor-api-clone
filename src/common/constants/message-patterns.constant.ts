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
  SMART_MONITORING_DEVICE_DEVICE: 'smart_monitoring_device.insert.device',
  SMART_MONITORING_DEVICE_MEASUREMENT: 'smart_monitoring_device.insert.measurement',
  SMART_MONITORING_DEVICE_ALERT: 'smart_monitoring_device.insert.alert',
  TOWER_CRANE_DEVICE: 'tower_crane.insert.device',
  TOWER_CRANE_MEASUREMENT: 'tower_crane.insert.measurement',
  TOWER_CRANE_ALERT: 'tower_crane.insert.alert',
  CONFINED_SPACE_DEVICE: 'confined_space.insert.device',
  CONFINED_SPACE_MEASUREMENT: 'confined_space.insert.measurement',
  CONFINED_SPACE_ALERT: 'confined_space.insert.alert',
  LOCK_KEY_DEVICE: 'lock_key.insert.device',
  LOCK_KEY_MEASUREMENT: 'lock_key.insert.measurement',
  LOCK_KEY_ALERT: 'lock_key.insert.alert',
  SCAFFOLD_COUPLER_DEVICE: 'scaffold_coupler.insert.device',
  SCAFFOLD_COUPLER_MEASUREMENT: 'scaffold_coupler.insert.measurement',
  SCAFFOLD_COUPLER_ALERT: 'scaffold_coupler.insert.alert',
  MOBILE_PLANT_OPERATION_DEVICE: 'mobile_plant_operation.insert.device',
  MOBILE_PLANT_OPERATION_MEASUREMENT: 'mobile_plant_operation.insert.measurement',
  MOBILE_PLANT_OPERATION_ALERT: 'mobile_plant_operation.insert.alert',
  DIGITALISED_TRACKING_SYSTEM_DEVICE: 'digitalised_tracking_system.insert.device',
  MEWP_ALERT: 'mewp.insert.alert',
  E_PERMIT_ALERT: 'e_permit.insert.alert',
  DIGITALISED_TRACKING_SYSTEM_ALERT: 'digitalised_tracking_system.insert.alert',

  AI_MONITORING_PULL_DEVICE: 'ai_monitoring.pull.device',
  AI_MONITORING_PULL_ALERT: 'ai_monitoring.pull.alert',
  AI_MONITORING_PULL_ALERT_VIDEO: 'ai_monitoring.pull.alert_video',
  AI_MONITORING_PULL_ALERT_HANDLING_STATUS: 'ai_monitoring.pull.alert_handling_status',
  AI_MONITORING_PULL_MEASUREMENT: 'ai_monitoring.pull.measurement',
  SMART_MONITORING_DEVICE_PULL_DEVICE: 'smart_monitoring_device.pull.device',
  TOWER_CRANE_PULL_DEVICE: 'tower_crane.pull.device',
  MOBILE_PLANT_OPERATION_PULL_DEVICE: 'mobile_plant_operation.pull.device',
  CONFINED_SPACE_PULL_DEVICE: 'confined_space.pull.device',
  LOCK_KEY_PULL_DEVICE: 'lock_key.pull.device',
  SCAFFOLD_COUPLER_PULL_DEVICE: 'scaffold_coupler.pull.device',
  DIGITALISED_TRACKING_SYSTEM_PULL_DEVICE: 'digitalised_tracking_system.pull.device',
  E_PERMIT_PULL_DEVICE: 'e_permit.pull.device',
  E_PERMIT_PULL_DATA: 'e_permit.pull.data',
  DIGITALISED_TRACKING_SYSTEM_PULL_DATA: 'digitalised_tracking_system.pull.data',
  VR_TRAINING_PULL_DATA: 'vr_training.pull.data',
  SOFTWARE_INSERT_DATA: 'software.insert.data',
  SP_VENDOR_PULL_MEASUREMENT: 'sp_vendor.pull.measurement',
  SP_VENDOR_PULL_ALERT: 'sp_vendor.pull.alert',
  UPDATE_DEVICE_LATEST_MEASUREMENTS: 'update_device_latest_measurements',
  IOT_DEVICE_4S: 'iot_device_4s.insert.device',
  MEWP_PULL_DEVICE: 'mewp.pull.device',
} as const;
