/**
 * ISmartWatch interface - matches ECMP UI expectations
 * Based on viact-app/src/components/SmartWatch/types.ts
 */

export interface ISmartWatchGroup {
  id: string;
  company_code: string;
  name: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface ISmartWatch {
  // Basic info
  id: string; // deviceSn without prefix
  sn: string; // deviceSn without prefix
  company_code: string;
  name: string;
  description: string;
  type: string;
  color: string;
  mode?: string;

  // Status & event
  status: 'ACTIVE' | 'IDLE' | 'INACTIVE';
  event: string; // latest event type
  timestamp: string; // latest event timestamp
  action?: any; // event metadata

  // Health metrics (latest values)
  heart_rate: number;
  temperature: number;
  blood_oxygen: number;
  blood_pressure_systolic: number;
  blood_pressure_diastolic: number;
  step_count: number;
  calorie: number;
  distance_travel: number;
  fatigue: number;
  on_body: number; // 0 or 1

  // Device status
  battery: number;
  rssi: string; // signal strength
  isConnected: boolean;

  // Location
  longitude: number;
  latitude: number;
  location_id?: string;
  location_timeout?: number;
  location_timeout_unit?: string;

  // Boolean alerts (from recent alerts)
  sos: boolean;
  fall: boolean;
  standstill: boolean;
  health_abnormal: boolean;
  watch_off: boolean;
  helmet_off: boolean;
  clock_in: boolean;
  area_in: boolean;
  geo_fence: boolean;

  // Timeouts
  health_event_timeout: number;

  // Groups (P2)
  groups: ISmartWatchGroup[];

  // Timestamps
  created_at: string;
  updated_at: string;
}

export interface ISmartWatchEvent {
  id: string;
  sn: string; // deviceSn without prefix
  name: string; // device name
  event: string; // event type
  timestamp: string;
  latitude: number;
  longitude: number;
  heart_rate?: number;
  temperature?: number;
  battery?: number;
  blood_oxygen?: number;
  // ... other sensor values at alert time
}

export interface ISmartWatchEventChartItem {
  timestamp: string; // time bucket
  event_type: string;
  count: number;
}

export interface ISmartWatchMonitoringCharts {
  heart_rate: Array<{ timestamp: string; value: number }>;
  temperature: Array<{ timestamp: string; value: number }>;
  blood_oxygen: Array<{ timestamp: string; value: number }>;
  blood_pressure_systolic: Array<{ timestamp: string; value: number }>;
  blood_pressure_diastolic: Array<{ timestamp: string; value: number }>;
  step_count: Array<{ timestamp: string; value: number }>;
  battery: Array<{ timestamp: string; value: number }>;
  location: Array<{ timestamp: string; latitude: number; longitude: number }>;
}
