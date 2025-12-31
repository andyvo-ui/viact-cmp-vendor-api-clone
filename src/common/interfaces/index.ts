export interface IOAuthUser {
  active: boolean;
  client_id: string;
  siteId: string;
  cicSiteId?: number;
  scope: string[];
}
