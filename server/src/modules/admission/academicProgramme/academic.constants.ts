export const ACADEMIC_PROGRAMME_LEVELS = [
  "PRIMARY",
  "SECONDARY",
  "HIGHER_SECONDARY",
  "DEGREE_PASS",
  "HONOURS",
] as const;

export type AcademicProgrammeLevel = (typeof ACADEMIC_PROGRAMME_LEVELS)[number];
