// Interface matching ECMP UI expectations
export interface ISmartWatchGroup {
  id: string;
  company_code: string;
  name: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  device_count?: number;        // Number of devices in group
  devices?: string[];            // Array of device serial numbers (without prefix)
}

export interface ICreateGroupRequest {
  company_code: string;
  name: string;
  description?: string;
}

export interface IUpdateGroupRequest {
  name?: string;
  description?: string;
}

export interface IGroupWithDevices extends ISmartWatchGroup {
  devices: string[];
}

export interface IAssignDevicesToGroupRequest {
  group_id: string;
  device_sns: string[];          // Serial numbers without prefix
}
