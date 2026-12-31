export const CLASS_ROUTINE_STATUS = [
  "DRAFT",
  "PUBLISHED",
  "WITHDRAWN",
] as const;

export type TClassRoutineStatus = (typeof CLASS_ROUTINE_STATUS)[number];

export const CLASS_ROUTINE_ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
] as const;

export const CLASS_ROUTINE_MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
