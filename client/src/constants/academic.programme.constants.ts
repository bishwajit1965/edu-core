export const ACADEMIC_PROGRAMME_NAMES = [
  "Class Six",
  "Class Seven",
  "Class Eight",
  "Class Nine",
  "Class Ten",
  "HSC",
  "Degree Pass",
  "Honours",
] as const;

export const ACADEMIC_PROGRAMME_CODES = [
  "SIX",
  "SEVEN",
  "EIGHT",
  "NINE",
  "TEN",
  "HSC",
  "DEGREE",
  "HONOURS",
] as const;

export const ACADEMIC_PROGRAMME_LEVELS = [
  "PRIMARY",
  "SECONDARY",
  "HIGHER_SECONDARY",
  "DEGREE_PASS",
  "HONOURS",
] as const;

// ACADEMIC PROGRAMME NAMES

export type AcademicProgrammeNames = (typeof ACADEMIC_PROGRAMME_NAMES)[number];

export const ACADEMIC_PROGRAMME_NAME_OPTIONS = Object.values(
  ACADEMIC_PROGRAMME_NAMES,
).map((academicProgrammeCode) => ({
  label: academicProgrammeCode.replaceAll("_", " "),
  value: academicProgrammeCode,
}));

// ACADEMIC PROGRAMME CODES

export type AcademicProgrammeCodes = (typeof ACADEMIC_PROGRAMME_CODES)[number];

export const ACADEMIC_PROGRAMME_CODE_OPTIONS = Object.values(
  ACADEMIC_PROGRAMME_CODES,
).map((academicProgrammeCode) => ({
  label: academicProgrammeCode.replaceAll("_", " "),
  value: academicProgrammeCode,
}));

// ACADEMIC PROGRAMME LEVELS

export type AcademicProgrammeLevel = (typeof ACADEMIC_PROGRAMME_LEVELS)[number];

export const ACADEMIC_PROGRAMME_OPTIONS = Object.values(
  ACADEMIC_PROGRAMME_LEVELS,
).map((programme) => ({
  label: programme.replaceAll("_", " "),
  value: programme,
}));
