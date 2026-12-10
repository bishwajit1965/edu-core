export const ACADEMIC_PROGRAMME_LEVELS = [
  "PRIMARY",
  "SECONDARY",
  "HIGHER_SECONDARY",
  "DEGREE_PASS",
  "HONOURS",
] as const;

export const ACADEMIC_PROGRAMME_OPTIONS = Object.values(
  ACADEMIC_PROGRAMME_LEVELS,
).map((programme) => ({
  label: programme.replaceAll("_", " "),
  value: programme,
}));

export type AcademicProgrammeLevel = (typeof ACADEMIC_PROGRAMME_LEVELS)[number];
