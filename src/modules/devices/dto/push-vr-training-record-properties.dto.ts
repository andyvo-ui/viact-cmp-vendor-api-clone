import { IsString, IsNotEmpty, IsInt, IsArray, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Training Type Enum Values
 * 1- Safety Training
 * 2- Emergency Training
 * 3- Operation Training
 * 4- Technical Skills
 * 5- Quality and Compliance
 * 6- Site and Environmental Awareness
 * 7- Interpersonal Skills
 */
export const TRAINING_TYPE = {
  SAFETY_TRAINING: 1,
  EMERGENCY_TRAINING: 2,
  OPERATION_TRAINING: 3,
  TECHNICAL_SKILLS: 4,
  QUALITY_AND_COMPLIANCE: 5,
  SITE_AND_ENVIRONMENTAL_AWARENESS: 6,
  INTERPERSONAL_SKILLS: 7,
} as const;

export const TRAINING_TYPE_VALUES = Object.values(TRAINING_TYPE);

/**
 * Training Record Properties DTO for vr-training category
 */
export class TrainingRecordPropertiesDto {
  @ApiProperty({
    description: 'Training ID (e.g., vr-Training-001)',
    example: 'vr-Training-001',
  })
  @IsString()
  @IsNotEmpty()
  trainingId: string;

  @ApiProperty({
    description:
      'Type of training provided: 1-Safety Training, 2-Emergency Training, 3-Operation Training, 4-Technical Skills, 5-Quality and Compliance, 6-Site and Environmental Awareness, 7-Interpersonal Skills',
    example: TRAINING_TYPE.SAFETY_TRAINING,
    enum: TRAINING_TYPE_VALUES,
  })
  @IsInt()
  @IsIn(TRAINING_TYPE_VALUES, {
    message: `trainingType must be one of: ${TRAINING_TYPE_VALUES.join(', ')}`,
  })
  trainingType: number;

  @ApiProperty({
    description: 'Name of the training session (e.g., Safety Training)',
    example: 'Safety Training',
  })
  @IsString()
  @IsNotEmpty()
  trainingName: string;

  @ApiProperty({
    description: 'Name of the party providing the training (e.g., Company A)',
    example: 'Company A',
  })
  @IsString()
  @IsNotEmpty()
  disclosingParty: string;

  @ApiProperty({
    description: 'Names of recipients (e.g., ["John", "Doe"])',
    example: ['John', 'Doe'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  disclosingRecipient: string[];
}

