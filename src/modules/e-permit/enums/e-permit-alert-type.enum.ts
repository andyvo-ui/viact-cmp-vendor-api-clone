/**
 * E-Permit Alert Type enumeration
 * Based on 20.3SW-PTW-003 specification
 */
export enum EPermitAlertType {
  PERMIT_EXPIRED = 1,
  PERMIT_EXPIRING_SOON = 2,
  PERMIT_NOT_APPROVED = 3,
  PERMIT_CANCELLED = 4,
  SAFETY_VIOLATION = 5,
  INVALID_PERMIT_ACCESS = 6,
  OTHERS = 7,
}

/**
 * Human-readable labels for E-Permit Alert Types
 */
export const EPermitAlertTypeLabels: Record<EPermitAlertType, string> = {
  [EPermitAlertType.PERMIT_EXPIRED]: 'Permit Expired',
  [EPermitAlertType.PERMIT_EXPIRING_SOON]: 'Permit Expiring Soon',
  [EPermitAlertType.PERMIT_NOT_APPROVED]: 'Permit Not Approved',
  [EPermitAlertType.PERMIT_CANCELLED]: 'Permit Cancelled',
  [EPermitAlertType.SAFETY_VIOLATION]: 'Safety Violation',
  [EPermitAlertType.INVALID_PERMIT_ACCESS]: 'Invalid Permit Access',
  [EPermitAlertType.OTHERS]: 'Others',
};

