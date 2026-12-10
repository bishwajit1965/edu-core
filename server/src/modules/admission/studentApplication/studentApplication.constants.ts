export const STUDENT_APPLICATION_STATUSES = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "CORRECTION_REQUIRED",
  "APPROVED",
  "RESUBMITTED",
  "REJECTED",
] as const;

export type StudentApplicationStatus =
  (typeof STUDENT_APPLICATION_STATUSES)[number];
