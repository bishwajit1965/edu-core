import axiosInstance from "../../../lib/axios.js";
import studentAxiosInstance from "../../website/publicModules/student/components/studentAxios.js";

// ========================================================
// 1. SHARED TYPES & INTERFACES
// ========================================================

export type StudentApplicationStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "CORRECTION_REQUIRED"
  | "RESUBMITTED"
  | "APPROVED"
  | "REJECTED";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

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
  reviewedBy:
    | string
    | {
        _id: string;
        name: string;
        email: string;
      };
  reviewedAt: string;
}

export interface IAcademicProgrammeInfo {
  _id: string;
  name: string;
  code: string;
  level: string;
}

export interface IAdmissionProgrammeInfo {
  _id: string;
  academicProgramme: IAcademicProgrammeInfo;
  academicSession: string;
  applicationStartDate: string;
  applicationEndDate: string;
  isAdmissionOpen: boolean;
}

export interface IStudentApplication {
  _id: string;
  applicationNumber: string;

  admissionProgramme: IAdmissionProgrammeInfo | string;

  name: string;
  dateOfBirth: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  studentEmail: string;
  emailVerified: boolean;

  existingStudent?:
    | string
    | {
        _id: string;
        studentId: string;
      };

  studentId?: string;

  photo: IStudentApplicationDocument;

  fatherName: string;
  fatherOccupation: string;
  fatherNationalId?: string;

  motherName: string;
  motherOccupation: string;

  guardianMobile: string;
  yearlyFamilyIncome?: number;

  presentAddress: IApplicationAddress;
  permanentAddress: IApplicationAddress;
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

  reviewHistory: IApplicationReviewHistory[];

  resubmissionCount: number;
  lastResubmittedAt?: string;

  reviewedBy?:
    | {
        _id: string;
        name: string;
        email: string;
      }
    | string;

  reviewedAt?: string;

  isDeleted: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Pagination and Admin query types

export interface IStudentApplicationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface IStudentApplicationListResponse {
  meta: IStudentApplicationPagination;
  applications: IStudentApplication[];
}

export interface IStudentApplicationQuery {
  page?: number;
  limit?: number;
  status?: StudentApplicationStatus;
  admissionProgramme?: string;
}

export interface ReviewStudentApplicationPayload {
  status: StudentApplicationStatus;
  adminRemarks?: string;
  correctionMessage?: string;
}

// Public API payload types

export interface RequestApplicationOtpPayload {
  email: string;
}

export interface VerifyApplicationOtpPayload {
  email: string;
  otp: string;
}

export interface RequestCorrectionOtpPayload {
  applicationNumber: string;
  email: string;
}

export interface VerifyCorrectionOtpPayload {
  applicationNumber: string;
  email: string;
  otp: string;
}

export interface StudentApplicationStatusResponse {
  applicationNumber: string;
  status: StudentApplicationStatus;
  correctionMessage: string;
}

export interface ExistingStudentPrefillResponse {
  existingStudentFound: boolean;
  ambiguousMatch?: boolean;
  identityConfirmationRequired?: boolean;
  message: string;

  prefill: {
    name?: string;
    studentEmail?: string;
    dateOfBirth?: string;
    gender?: string;
    fatherName?: string;
    fatherOccupation?: string;
    fatherNationalId?: string;
    motherName?: string;
    motherOccupation?: string;
    yearlyFamilyIncome?: number;
    guardianMobile?: string;
  } | null;

  existingStudent?: {
    studentId?: string;
    presentAddress?: unknown;
    permanentAddress?: unknown;
    photo?: unknown;
  };
}

export interface StudentApplicationSubmissionResponse {
  applicationNumber: string;
  status: StudentApplicationStatus;
}

// ========================================================
// 2. COMMON ENDPOINTS
// ========================================================

const STUDENT_APPLICATION_ENDPOINT = "/student-applications";

const STUDENT_APPLICATION_PREFILL = `${STUDENT_APPLICATION_ENDPOINT}/student`;

// ========================================================
// 3. PUBLIC STUDENT APPLICATION APIs
// ========================================================

/**
 * Get logged-in student's application status.
 */
export const getMyStudentApplication = async () => {
  const response = await studentAxiosInstance.get<
    ApiResponse<StudentApplicationStatusResponse | null>
  >(`${STUDENT_APPLICATION_ENDPOINT}/application-status`);

  return response.data.data;
};

/**
 * Get existing student data for application prefill.
 */
export const getStudentIfExistsToPrefill = async (
  email: string,
): Promise<ExistingStudentPrefillResponse> => {
  const response = await axiosInstance.get<
    ApiResponse<ExistingStudentPrefillResponse>
  >(STUDENT_APPLICATION_PREFILL, {
    params: { email },
  });

  return response.data.data;
};

/**
 * Get admission programmes for the public application page.
 */
export const getPublicAdmissionProgrammes = async () => {
  const response = await axiosInstance.get<ApiResponse<unknown>>(
    `${STUDENT_APPLICATION_ENDPOINT}/student`,
  );

  return response.data.data;
};

/**
 * Request OTP before submitting a new application.
 */
export const requestApplicationOtp = async (
  payload: RequestApplicationOtpPayload,
) => {
  const response = await axiosInstance.post<ApiResponse<unknown>>(
    `${STUDENT_APPLICATION_ENDPOINT}/request-otp`,
    payload,
  );

  return response.data;
};

/**
 * Verify applicant's email OTP.
 */
export const verifyApplicationOtp = async (
  payload: VerifyApplicationOtpPayload,
) => {
  const response = await axiosInstance.post<ApiResponse<unknown>>(
    `${STUDENT_APPLICATION_ENDPOINT}/verify-otp`,
    payload,
  );

  return response.data;
};

/**
 * Submit a new student application.
 */
export const createStudentApplication = async (payload: FormData) => {
  const response = await axiosInstance.post<
    ApiResponse<StudentApplicationSubmissionResponse>
  >(STUDENT_APPLICATION_ENDPOINT, payload);

  return response.data;
};

/**
 * Request OTP for the correction workflow.
 */
export const requestCorrectionOtp = async (
  payload: RequestCorrectionOtpPayload,
) => {
  const response = await axiosInstance.post<ApiResponse<unknown>>(
    `${STUDENT_APPLICATION_ENDPOINT}/correction/request-otp`,
    payload,
  );

  return response.data;
};

/**
 * Verify OTP before allowing application correction.
 */
export const verifyCorrectionOtp = async (
  payload: VerifyCorrectionOtpPayload,
) => {
  const response = await axiosInstance.post<ApiResponse<unknown>>(
    `${STUDENT_APPLICATION_ENDPOINT}/correction/verify-otp`,
    payload,
  );

  return response.data;
};

/**
 * Resubmit a corrected application.
 */
export const resubmitStudentApplication = async (
  applicationNumber: string,
  payload: FormData,
) => {
  const response = await axiosInstance.patch<
    ApiResponse<StudentApplicationSubmissionResponse>
  >(`${STUDENT_APPLICATION_ENDPOINT}/${applicationNumber}/correction`, payload);

  return response.data;
};

// ========================================================
// 4. ADMIN STUDENT APPLICATION APIs
// ========================================================

/**
 * Get all student applications.
 */
export const getAllStudentApplications = async (
  params: IStudentApplicationQuery = {},
): Promise<IStudentApplicationListResponse> => {
  const response = await axiosInstance.get<
    ApiResponse<IStudentApplicationListResponse>
  >(STUDENT_APPLICATION_ENDPOINT, {
    params,
  });

  return response.data.data;
};

/**
 * Get a single student application.
 */
export const getStudentApplicationById = async (
  id: string,
): Promise<IStudentApplication> => {
  const response = await axiosInstance.get<ApiResponse<IStudentApplication>>(
    `${STUDENT_APPLICATION_ENDPOINT}/${id}`,
  );

  return response.data.data;
};

/**
 * Review a student application.
 */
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
