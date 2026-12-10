export const ADMISSION_DOCUMENT_TYPES = [
  "PHOTOGRAPH",
  "BIRTH_CERTIFICATE",
  "PASS_CERTIFICATE",
  "MARKSHEET",
  "TESTIMONIAL",
  "TRANSFER_CERTIFICATE",
  "OTHER",
] as const;

export type AdmissionDocumentType = (typeof ADMISSION_DOCUMENT_TYPES)[number];
