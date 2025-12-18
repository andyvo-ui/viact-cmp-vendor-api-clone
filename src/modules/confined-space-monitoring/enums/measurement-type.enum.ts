/**
 * Confined Space Measurement Type enumeration
 * Based on CIC 18.2HW-GD-002 specification
 */
export enum ConfinedSpaceMeasurementType {
  TEMPERATURE = 'temperature',
  O2 = 'o2',
  PM10 = 'pm10',
  PM25 = 'pm25',
  HUMIDITY = 'humidity',
  H2S = 'h2s',
  CO = 'co',
  CO2 = 'co2',
  CH4 = 'ch4',
  LEL = 'lel',
  ILLUMINANCE = 'illuminance',
  WIND_SPEED = 'windSpeed',
  ONLINE_STATUS = 'onlineStatus',
  LOCATION = 'location',
}

/**
 * Human-readable labels for Measurement Types
 */
export const ConfinedSpaceMeasurementTypeLabels: Record<ConfinedSpaceMeasurementType, string> = {
  [ConfinedSpaceMeasurementType.TEMPERATURE]: 'Temperature',
  [ConfinedSpaceMeasurementType.O2]: 'Oxygen (O2)',
  [ConfinedSpaceMeasurementType.PM10]: 'Particulate Matter (PM10)',
  [ConfinedSpaceMeasurementType.PM25]: 'Particulate Matter (PM2.5)',
  [ConfinedSpaceMeasurementType.HUMIDITY]: 'Humidity',
  [ConfinedSpaceMeasurementType.H2S]: 'Hydrogen Sulfide (H2S)',
  [ConfinedSpaceMeasurementType.CO]: 'Carbon Monoxide (CO)',
  [ConfinedSpaceMeasurementType.CO2]: 'Carbon Dioxide (CO2)',
  [ConfinedSpaceMeasurementType.CH4]: 'Methane (CH4)',
  [ConfinedSpaceMeasurementType.LEL]: 'Lower Explosive Limit (LEL)',
  [ConfinedSpaceMeasurementType.ILLUMINANCE]: 'Illuminance',
  [ConfinedSpaceMeasurementType.WIND_SPEED]: 'Wind Speed',
  [ConfinedSpaceMeasurementType.ONLINE_STATUS]: 'Online Status',
  [ConfinedSpaceMeasurementType.LOCATION]: 'Location (GPS Coordinates)',
};
