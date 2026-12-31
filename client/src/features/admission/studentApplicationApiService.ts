import axiosInstance from "../../lib/axios.js";
import type { StudentApplicationStatus } from "../publicApiServices/studentApplicationPublicApiService/studentApplicationPublicApiService.js";

// ============================================
// COMMON API RESPONSE
// ============================================

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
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

export interface IApplicationAcademicProgramme {
  _id: string;
  name: string;
  code: string;
  level: string;
}

export interface IApplicationAdmissionProgramme {
  _id: string;
  academicProgramme: IApplicationAcademicProgramme;
  academicSession: string;
  applicationStartDate: string;
  applicationEndDate: string;
  isAdmissionOpen: boolean;
  requiredDocuments: {
    documentType: string;
    label: string;
    isRequired: boolean;
    allowedMimeTypes: string[];
    maxSizeInMB: number;
  }[];
}

export interface IStudentApplicationAddress {
  village: string;
  postOffice: string;
  postCode: string;
  upazila: string;
  district: string;
}
export interface IApplicationReviewer {
  _id: string;
  name: string;
  email: string;
}

export interface IStudentApplicationReviewHistory {
  status: StudentApplicationStatus;
  adminRemarks?: string;
  correctionMessage?: string;
  reviewedAt: string;
  reviewedBy: string | IApplicationReviewer;
}

export interface IStudentApplication {
  _id: string;
  applicationNumber: string;

  admissionProgramme: IApplicationAdmissionProgramme;

  name: string;
  dateOfBirth: string;
  gender: "MALE" | "FEMALE" | "OTHER";

  studentEmail: string;
  emailVerified: boolean;

  photo: IStudentApplicationDocument;

  fatherName: string;
  fatherOccupation: string;
  fatherNationalId?: string;

  motherName: string;
  motherOccupation: string;

  guardianMobile: string;
  yearlyFamilyIncome?: number;

  presentAddress: IStudentApplicationAddress;
  permanentAddress: IStudentApplicationAddress;
  isPermanentAddressSame: boolean;

  previousInstitution: string;
  previousClass: string;
  previousRoll?: string;
  previousRegistrationNumber?: string;
  previousGPA?: number;

  documents: IStudentApplicationDocument[];

  status: StudentApplicationStatus;
  adminRemarks?: string;
  correctionMessage?: string;

  reviewHistory: IStudentApplicationReviewHistory[];

  resubmissionCount: number;
  lastResubmittedAt?: string;

  reviewedBy?: string | IApplicationReviewer;
  reviewedAt?: string;

  isDeleted: boolean;

  createdAt?: string;
  updatedAt?: string;
}

export interface IStudentApplicationQuery {
  page?: number;
  limit?: number;
  status?: StudentApplicationStatus;
  admissionProgramme?: string;
}

export interface IStudentApplicationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface IStudentApplicationListResponse {
  meta: IStudentApplicationMeta;
  applications: IStudentApplication[];
}

// ============================================
// REVIEW PAYLOAD
// ============================================

export interface ReviewStudentApplicationPayload {
  status: StudentApplicationStatus;

  adminRemarks?: string;
  correctionMessage?: string;
}

// ============================================
// API ENDPOINT
// ============================================

const STUDENT_APPLICATION_ENDPOINT = "/student-applications";

// ============================================
// ADMIN STUDENT APPLICATION API
// ============================================

// GET ALL STUDENT APPLICATIONS

export const getAllStudentApplications = async (
  params: IStudentApplicationQuery = {},
): Promise<IStudentApplicationListResponse> => {
  const response = await axiosInstance.get<
    ApiResponse<IStudentApplicationListResponse>
  >(STUDENT_APPLICATION_ENDPOINT, { params });

  return response.data.data;
};

// GET SINGLE STUDENT APPLICATION

export const getSingleStudentApplication = async (
  id: string,
): Promise<IStudentApplication> => {
  const response = await axiosInstance.get<ApiResponse<IStudentApplication>>(
    `${STUDENT_APPLICATION_ENDPOINT}/${id}`,
  );

  return response.data.data;
};

// REVIEW STUDENT APPLICATION

export const reviewStudentApplication = async (
  id: string,
  payload: ReviewStudentApplicationPayload,
): Promise<IStudentApplication> => {
  const response = await axiosInstance.patch<ApiResponse<IStudentApplication>>(
    `${STUDENT_APPLICATION_ENDPOINT}/${id}/review`,
    payload,
  );

  return response.data.data;
};
