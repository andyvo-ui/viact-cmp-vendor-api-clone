/**
 * E-Permit Status Enum
 * Represents the lifecycle status of an electronic permit-to-work
 */
export enum EPermitStatus {
  /** Applied for - Initial state when permit is requested */
  APPLIED_FOR = 1,

  /** Under approval - Permit is being reviewed */
  UNDER_APPROVAL = 2,

  /** Effective - Permit is approved and active */
  EFFECTIVE = 3,

  /** Cancelled - Permit was cancelled before expiration */
  CANCELLED = 4,

  /** Expired but not cancelled - Permit expired naturally */
  EXPIRED_NOT_CANCELLED = 5,
}

/**
 * Human-readable labels for E-Permit Status
 */
export const EPermitStatusLabels: Record<EPermitStatus, string> = {
  [EPermitStatus.APPLIED_FOR]: 'Applied for',
  [EPermitStatus.UNDER_APPROVAL]: 'Under approval',
  [EPermitStatus.EFFECTIVE]: 'Effective',
  [EPermitStatus.CANCELLED]: 'Cancelled',
  [EPermitStatus.EXPIRED_NOT_CANCELLED]: 'Expired but not cancelled',
};

/**
 * Get human-readable description of permit status
 */
export function getEPermitStatusDescription(status: EPermitStatus): string {
  return EPermitStatusLabels[status] || 'Unknown status';
}

