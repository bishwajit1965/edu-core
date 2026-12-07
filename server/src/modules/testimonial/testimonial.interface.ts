import { Model, Types } from "mongoose";

import {
  TESTIMONIAL_STATUS,
  TESTIMONIAL_SUBJECT_TYPE,
  TESTIMONIAL_REVIEW_ACTION,
} from "./testimonial.constant.js";

export type TestimonialStatus =
  (typeof TESTIMONIAL_STATUS)[keyof typeof TESTIMONIAL_STATUS];

export type TestimonialSubjectType =
  (typeof TESTIMONIAL_SUBJECT_TYPE)[keyof typeof TESTIMONIAL_SUBJECT_TYPE];

export type TestimonialReviewAction =
  (typeof TESTIMONIAL_REVIEW_ACTION)[keyof typeof TESTIMONIAL_REVIEW_ACTION];

export interface ITestimonialStudentPhoto {
  url: string;
  publicId: string;
}

export interface ITestimonialStudentSnapshot {
  name: string;
  photo?: ITestimonialStudentPhoto | null;
  dateOfBirth?: Date | null;
  gender?: string;
  studentEmail?: string;
  birthRegistrationNumber?: string;
  fatherName?: string;
  fatherOccupation?: string;
  motherName?: string;
  motherOccupation?: string;
  studentId?: string;
  roll?: string;
  registrationNumber?: string;
  className?: string;
  group?: string;
  section?: string;
  department?: string;
  academicSession: string;
  examination?: string;
  result?: string;
  boardRollNumber?: string;
  registrationYear?: number;
  educationBoard?: string;
  presentAddress?: string;
  permanentAddress?: string;
  admissionDate?: Date | null;
  leavingDate?: Date | null;
}

export interface ITestimonialSubject {
  subjectCode: string;
  subjectName: string;
  subjectType: TestimonialSubjectType;
}

export interface ITestimonialApproval {
  reviewedBy?: Types.ObjectId | null;
  reviewedAt?: Date | null;
  remarks?: string;
}

export interface ITestimonialReviewHistory {
  action: TestimonialReviewAction;
  performedBy: Types.ObjectId;
  remarks?: string;
  performedAt?: Date;
}

export interface ITestimonialIssuedDocument {
  url?: string | null;
  publicId?: string | null;
  resourceType?: "raw";
  format?: string;
  size?: number | null;
  issuedAt?: Date | null;
  issuedBy?: Types.ObjectId | null;
}

export interface ITestimonial {
  student?: Types.ObjectId | null;
  studentSnapshot: ITestimonialStudentSnapshot;
  subjects: ITestimonialSubject[];
  purpose: string;
  testimonialContent: string;
  status: TestimonialStatus;
  approval?: ITestimonialApproval;
  reviewHistory: ITestimonialReviewHistory[];
  isPublished: boolean;
  publishedAt?: Date | null;
  publishedBy?: Types.ObjectId | null;
  serialNumber?: string | null;
  issuedDocument?: ITestimonialIssuedDocument;
  securityCodeHash?: string | null;

  // Cancellation metadata
  cancelledAt?: Date | null;
  cancelledBy?: Types.ObjectId | null;
  cancellationReason?: string;

  // Revocation metadata
  revokedAt?: Date | null;
  revokedBy?: Types.ObjectId | null;
  revocationReason?: string;

  isDeleted: boolean;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TestimonialModel extends Model<ITestimonial> {}
