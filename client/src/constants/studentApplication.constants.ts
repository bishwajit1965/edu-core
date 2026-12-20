// ============================================
// STUDENT APPLICATION STATUS
// ============================================

export const STUDENT_APPLICATION_STATUSES = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "CORRECTION_REQUIRED",
  "RESUBMITTED",
  "APPROVED",
  "REJECTED",
] as const;

export type StudentApplicationStatus =
  (typeof STUDENT_APPLICATION_STATUSES)[number];

export const STUDENT_APPLICATION_STATUS_OPTIONS =
  STUDENT_APPLICATION_STATUSES.map((status) => ({
    label: status.replaceAll("_", " "),
    value: status,
  }));

// ============================================
// REVIEW STATUS OPTIONS
// ============================================

export const STUDENT_APPLICATION_REVIEW_OPTIONS: Record<
  StudentApplicationStatus,
  StudentApplicationStatus[]
> = {
  SUBMITTED: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["APPROVED", "CORRECTION_REQUIRED", "REJECTED"],
  CORRECTION_REQUIRED: [],
  RESUBMITTED: ["UNDER_REVIEW"],
  APPROVED: [],
  REJECTED: [],
};

// ============================================
// APPLICATION DOCUMENT TYPES
// ============================================

export const STUDENT_APPLICATION_DOCUMENT_TYPES = [
  "PHOTOGRAPH",
  "BIRTH_CERTIFICATE",
  "PASS_CERTIFICATE",
  "MARKSHEET",
  "TESTIMONIAL",
  "TRANSFER_CERTIFICATE",
  "OTHER",
] as const;

export type StudentApplicationDocumentType =
  (typeof STUDENT_APPLICATION_DOCUMENT_TYPES)[number];
