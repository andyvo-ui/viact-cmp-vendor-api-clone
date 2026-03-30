// Interface matching ECMP UI expectations
export interface ISmartWatchLocation {
  id: string;
  company_code: string;
  name: string;
  description?: string;
  limit: number;                  // device limit
  created_at: string;
  updated_at: string;
}

export interface ICreateLocationRequest {
  company_code: string;
  name: string;
  description?: string;
  limit?: number;
}

export interface IUpdateLocationRequest {
  name?: string;
  description?: string;
  limit?: number;
}
