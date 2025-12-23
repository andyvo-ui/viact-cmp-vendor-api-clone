/**
 * Certificate status for Digital Tracking System devices
 * 0-normal
 * 1-Expired
 * 2-Expires in 7 days
 * 3-Expires in 30 days
 * 4-Expires in half a year
 * 5-Expires in 1 year
 */
export enum CertificateStatus {
  NORMAL = 0,
  EXPIRED = 1,
  EXPIRES_IN_7_DAYS = 2,
  EXPIRES_IN_30_DAYS = 3,
  EXPIRES_IN_HALF_YEAR = 4,
  EXPIRES_IN_1_YEAR = 5,
}
