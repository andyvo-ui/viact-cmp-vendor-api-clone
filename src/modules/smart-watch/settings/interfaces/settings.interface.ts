// Interface matching ECMP UI expectations
export interface ISmartWatchAlertChannel {
  id: string;
  company_code: string;
  alert_email: boolean;
  alert_telegram: boolean;
  emails: string[];              // Array of email addresses
  telegram_channel: string;
  created_at: string;
  updated_at: string;
}

export interface ICreateSettingsRequest {
  company_code: string;
  alert_email?: boolean;
  alert_telegram?: boolean;
  emails?: string[];
  telegram_channel?: string;
}

export interface IUpdateSettingsRequest {
  alert_email?: boolean;
  alert_telegram?: boolean;
  emails?: string[];
  telegram_channel?: string;
}
