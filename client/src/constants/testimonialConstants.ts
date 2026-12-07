export const TESTIMONIAL_STATUS = {
  DRAFT: "DRAFT",
  PENDING_REVIEW: "PENDING_REVIEW",
  RETURNED_FOR_CORRECTION: "RETURNED_FOR_CORRECTION",
  APPROVED: "APPROVED",
  ISSUED: "ISSUED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
  REVOKED: "REVOKED",
} as const;

export type TestimonialSubjectType = "COMPULSORY" | "OPTIONAL" | "ELECTIVE";

export type TestimonialReviewAction =
  | "SUBMITTED"
  | "APPROVED"
  | "RETURNED"
  | "REJECTED"
  | "CANCELLED"
  | "REVOKED";

export type TestimonialStatus =
  (typeof TESTIMONIAL_STATUS)[keyof typeof TESTIMONIAL_STATUS];
