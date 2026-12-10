import { Types } from "mongoose";
import { StudentApplicationStatus } from "./studentApplication.constants.js";

export interface IApplicationAddress {
  village: string;
  postOffice: string;
  postCode: string;
  upazila: string;
  district: string;
}

export interface IStudentApplicationDocument {
  documentType: string;
  label: string;
  url: string;
  publicId: string;
  resourceType: "image" | "raw";
  format?: string;
  bytes?: number;
}

export interface IApplicationReviewHistory {
  status: StudentApplicationStatus;
  adminRemarks?: string;
  correctionMessage?: string;
  reviewedBy: Types.ObjectId;
  reviewedAt: Date;
}

export interface IStudentApplication {
  applicationNumber: string;

  admissionProgramme: Types.ObjectId;

  // Applicant information
  studentName: string;
  dateOfBirth: Date;
  gender: "MALE" | "FEMALE" | "OTHER";
  email: string;
  emailVerified: boolean;
  photograph: IStudentApplicationDocument;

  // Parents' information
  fatherName: string;
  fatherOccupation: string;
  fatherNid?: string;

  motherName: string;
  motherOccupation: string;

  // Guardian information
  guardianMobile: string;
  // guardianMobileVerified: boolean;
  familyIncome?: number;

  // Addresses
  presentAddress: IApplicationAddress;
  permanentAddress: IApplicationAddress;
  isPermanentAddressSame: boolean;

  // Previous academic information
  previousInstitution: string;
  previousClass: string;
  previousRoll?: string;
  previousRegistrationNumber?: string;
  previousGPA?: number;

  // Uploaded documents
  documents: IStudentApplicationDocument[];

  // Application processing
  status: StudentApplicationStatus;
  adminRemarks?: string;
  correctionMessage?: string;

  reviewHistory: IApplicationReviewHistory[];

  resubmissionCount: number;
  lastResubmittedAt?: Date;

  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;

  isDeleted: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}
