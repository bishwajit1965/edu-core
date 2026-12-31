export const CLASS_ROUTINE_STATUS = [
  "DRAFT",
  "PUBLISHED",
  "WITHDRAWN",
] as const;

export type IClassRoutineStatus = (typeof CLASS_ROUTINE_STATUS)[number];
