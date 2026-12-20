// FILE: application.programme.constants.ts

export const ADMISSION_DOCUMENT_TYPES = [
  "PHOTOGRAPH",
  "BIRTH_CERTIFICATE",
  "PASS_CERTIFICATE",
  "MARKSHEET",
  "TESTIMONIAL",
  "TRANSFER_CERTIFICATE",
  "OTHER",
] as const;

export const ADMISSION_PROGRAMME_OPTIONS = Object.values(
  ADMISSION_DOCUMENT_TYPES,
).map((admissionDocumentType) => ({
  label: admissionDocumentType.replaceAll("_", " "),
  value: admissionDocumentType,
}));

export type AdmissionDocumentType = (typeof ADMISSION_DOCUMENT_TYPES)[number];

export const ACADEMIC_PROGRAMME_LEVELS = [
  "PRIMARY",
  "SECONDARY",
  "HIGHER_SECONDARY",
  "DEGREE_PASS",
  "HONOURS",
] as const;

export const ACADEMIC_PROGRAMME_OPTIONS = Object.values(
  ACADEMIC_PROGRAMME_LEVELS,
).map((academicProgrammeType) => ({
  label: academicProgrammeType.replaceAll("_", " "),
  value: academicProgrammeType,
}));

export type AcademicProgrammeLevel = (typeof ACADEMIC_PROGRAMME_LEVELS)[number];

export const ADMISSION_PROGRAMME_SESSIONS = [
  "2025",
  "2026",
  "2027",
  "2028",
  "2029",
  "2030",
  "2031",
  "2032",
  "2033",
] as const;

export const ADMISSION_PROGRAMME_SESSION_OPTIONS = Object.values(
  ADMISSION_PROGRAMME_SESSIONS,
).map((admissionProgrammeSession) => ({
  label: admissionProgrammeSession.replaceAll("_", " "),
  value: admissionProgrammeSession,
}));

export type AdmissionProgrammeSessions =
  (typeof ADMISSION_PROGRAMME_SESSIONS)[number];
