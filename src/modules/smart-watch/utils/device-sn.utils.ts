/**
 * Device Serial Number (SN) Prefix Utilities
 *
 * CMP stores deviceSn with category prefix: "SM.CIC_SW_010"
 * ECMP UI expects deviceSn without prefix: "CIC_SW_010"
 *
 * These utilities handle conversion between formats.
 */

/**
 * Strip prefix from deviceSn for external APIs
 *
 * @param deviceSn - Device SN from CMP (e.g., "SM.CIC_SW_010")
 * @returns Device SN without prefix (e.g., "CIC_SW_010")
 *
 * @example
 * stripDeviceSnPrefix('SM.CIC_SW_010') // Returns: 'CIC_SW_010'
 * stripDeviceSnPrefix('AM.AI_001') // Returns: 'AI_001'
 * stripDeviceSnPrefix('CIC_SW_010') // Returns: 'CIC_SW_010' (no change)
 */
export function stripDeviceSnPrefix(deviceSn: string): string {
  if (!deviceSn) {
    return deviceSn;
  }

  // Remove prefix pattern: "XX." where XX is 2-3 uppercase letters
  return deviceSn.replace(/^[A-Z]{2,3}\./, '');
}

/**
 * Add prefix to deviceSn for internal queries
 *
 * @param deviceSn - Device SN from ECMP (e.g., "CIC_SW_010")
 * @param prefix - Category prefix (default: "SM" for smart-monitoring-device)
 * @returns Device SN with prefix (e.g., "SM.CIC_SW_010")
 *
 * @example
 * addDeviceSnPrefix('CIC_SW_010', 'SM') // Returns: 'SM.CIC_SW_010'
 * addDeviceSnPrefix('SM.CIC_SW_010', 'SM') // Returns: 'SM.CIC_SW_010' (no duplicate)
 */
export function addDeviceSnPrefix(
  deviceSn: string,
  prefix: string = 'SM',
): string {
  if (!deviceSn) {
    return deviceSn;
  }

  // If already has prefix, return as is
  if (/^[A-Z]{2,3}\./.test(deviceSn)) {
    return deviceSn;
  }

  return `${prefix}.${deviceSn}`;
}

/**
 * Get prefix from deviceSn
 *
 * @param deviceSn - Device SN (e.g., "SM.CIC_SW_010")
 * @returns Prefix (e.g., "SM") or null if no prefix
 *
 * @example
 * getDeviceSnPrefix('SM.CIC_SW_010') // Returns: 'SM'
 * getDeviceSnPrefix('CIC_SW_010') // Returns: null
 */
export function getDeviceSnPrefix(deviceSn: string): string | null {
  if (!deviceSn) {
    return null;
  }

  const match = deviceSn.match(/^([A-Z]{2,3})\./);
  return match ? match[1] : null;
}

/**
 * Check if deviceSn has prefix
 *
 * @param deviceSn - Device SN to check
 * @returns True if has prefix, false otherwise
 *
 * @example
 * hasDeviceSnPrefix('SM.CIC_SW_010') // Returns: true
 * hasDeviceSnPrefix('CIC_SW_010') // Returns: false
 */
export function hasDeviceSnPrefix(deviceSn: string): boolean {
  return getDeviceSnPrefix(deviceSn) !== null;
}

/**
 * Get smart watch filter pattern for SQL LIKE queries
 *
 * @returns Pattern to filter only smart watch devices (e.g., "SM.%")
 *
 * @example
 * const pattern = getSmartWatchFilterPattern();
 * // Use in query: WHERE deviceSn LIKE 'SM.%'
 */
export function getSmartWatchFilterPattern(): string {
  return 'SM.%';
}
