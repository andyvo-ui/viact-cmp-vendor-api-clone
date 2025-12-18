/**
 * Confined Space Alert Type enumeration
 * Based on CIC 18.3HW-GD-003 specification
 */
export enum ConfinedSpaceAlertType {
  HUMIDITY = 1,
  TEMPERATURE = 2,
  CO = 3,
  CO2 = 4,
  O2 = 5,
  HCHO = 6,
  TVOC = 7,
  PM25 = 8,
  PM10 = 9,
  H2S = 10,
  CH4 = 11,
  OTHERS = 9999,
}

/**
 * Human-readable labels for Confined Space Alert Types
 */
export const ConfinedSpaceAlertTypeLabels: Record<ConfinedSpaceAlertType, string> = {
  [ConfinedSpaceAlertType.HUMIDITY]: 'Humidity Alert',
  [ConfinedSpaceAlertType.TEMPERATURE]: 'Temperature Alert',
  [ConfinedSpaceAlertType.CO]: 'CO Alert',
  [ConfinedSpaceAlertType.CO2]: 'CO2 Alert',
  [ConfinedSpaceAlertType.O2]: 'O2 Alert',
  [ConfinedSpaceAlertType.HCHO]: 'HCHO Alert',
  [ConfinedSpaceAlertType.TVOC]: 'TVOC Alert',
  [ConfinedSpaceAlertType.PM25]: 'PM2.5 Alert',
  [ConfinedSpaceAlertType.PM10]: 'PM10 Alert',
  [ConfinedSpaceAlertType.H2S]: 'H2S Alert',
  [ConfinedSpaceAlertType.CH4]: 'CH4 Alert',
  [ConfinedSpaceAlertType.OTHERS]: 'Others',
};


