import { Types } from "mongoose";
import { ADMISSION_DOCUMENT_TYPES } from "./admissionProgramme.constants.js";

export type AdmissionDocumentType = (typeof ADMISSION_DOCUMENT_TYPES)[number];

export interface IAdmissionDocumentRequirement {
  documentType: AdmissionDocumentType;
  label: string;
  isRequired: boolean;
  allowedMimeTypes: string[];
  maxSizeInMB: number;
}

export interface IAdmissionEligibility {
  minimumAge?: number;
  maximumAge?: number;
  previousQualification?: string;
  minimumGPA?: number;
}

export interface IAdmissionProgramme {
  academicProgramme: Types.ObjectId;
  academicSession: string;

  applicationStartDate: Date;
  applicationEndDate: Date;
  isAdmissionOpen: boolean;

  eligibility: IAdmissionEligibility;
  requiredDocuments: IAdmissionDocumentRequirement[];

  isDeleted: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}
