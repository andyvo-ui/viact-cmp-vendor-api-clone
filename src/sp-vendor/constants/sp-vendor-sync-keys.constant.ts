/**
 * Sync type keys for lastSyncedAtByType (SP vendor pull).
 * Each pull flow reads/updates only its key so syncs do not overwrite each other.
 */
export const SP_PULL_SYNC_KEYS = {
  MEASUREMENTS: 'measurements',
  ALERTS: 'alerts',
} as const;

export function getDevicesSyncKey(category4S: string): string {
  return `${category4S}.devices`;
}

export function getSoftwareSyncKey(category4S: string): string {
  return `${category4S}.software`;
}
