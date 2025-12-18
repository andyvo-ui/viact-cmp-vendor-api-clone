/**
 * Location Type enumeration for Confined Space devices
 * Based on CIC 18.1HW-GD-001 specification
 */
export enum LocationType {
  GPS = 1,
  FLOOR_PLAN = 2,
}

/**
 * Human-readable labels for Location Types
 */
export const LocationTypeLabels: Record<LocationType, string> = {
  [LocationType.GPS]: 'GPS Positioning',
  [LocationType.FLOOR_PLAN]: 'Floor Plan Positioning',
};

/**
 * Location Type descriptions for documentation
 */
export const LocationTypeDescriptions: Record<LocationType, string> = {
  [LocationType.GPS]: 'GPS positioning - longitude and latitude are required',
  [LocationType.FLOOR_PLAN]: 'Floor plan positioning - planX and planY are required',
};


