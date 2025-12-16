/**
 * AI Monitoring Alert Types
 * API 17.3HW-AC-003 Push alerts data
 */
export enum AiAlertType {
  FATIGUED_DRIVING = 1,
  NO_DRIVER = 2,
  MAKING_OR_RECEIVING_PHONE_CALLS = 3,
  SMOKING_BEHAVIOUR = 4,
  DISTRACTED_DRIVING = 5,
  NOT_WEARING_SAFETY_HELMET = 6,
  NOT_WEARING_REFLECTIVE_VEST = 7,
  OPEN_FLAME = 8,
  OPEN_SMOKE = 9,
  RESTRICTED_AREA = 10,
  MECHANICAL_APPROACH = 11,
  EDGE_DANGEROUS_AREA = 12,
  LIFTING_AREA = 13,
  MACHINERY_SPEEDING = 14,
  NOT_WEARING_SAFETY_BELT = 15,
  LIFTING_HEIGHT_EXCEEDING_LIMIT = 16,
  OTHERS = 17,
}

/**
 * Human-readable labels for AI Alert Types
 */
export const AiAlertTypeLabels: Record<AiAlertType, string> = {
  [AiAlertType.FATIGUED_DRIVING]: 'Fatigued driving',
  [AiAlertType.NO_DRIVER]: 'No driver',
  [AiAlertType.MAKING_OR_RECEIVING_PHONE_CALLS]: 'Making or receiving phone calls',
  [AiAlertType.SMOKING_BEHAVIOUR]: 'Smoking behaviour',
  [AiAlertType.DISTRACTED_DRIVING]: 'Distracted driving',
  [AiAlertType.NOT_WEARING_SAFETY_HELMET]: 'Not wearing a safety helmet',
  [AiAlertType.NOT_WEARING_REFLECTIVE_VEST]: 'Not wearing a reflective vest',
  [AiAlertType.OPEN_FLAME]: 'Open flame',
  [AiAlertType.OPEN_SMOKE]: 'Open smoke',
  [AiAlertType.RESTRICTED_AREA]: 'Restricted area',
  [AiAlertType.MECHANICAL_APPROACH]: 'Mechanical approach',
  [AiAlertType.EDGE_DANGEROUS_AREA]: 'Edge dangerous area',
  [AiAlertType.LIFTING_AREA]: 'Lifting area',
  [AiAlertType.MACHINERY_SPEEDING]: 'Machinery speeding',
  [AiAlertType.NOT_WEARING_SAFETY_BELT]: 'Not wearing a safety belt',
  [AiAlertType.LIFTING_HEIGHT_EXCEEDING_LIMIT]: 'Lifting height exceeding the authorized limit',
  [AiAlertType.OTHERS]: 'Others',
};

