import axiosInstance from "../../../../lib/axios.js";

// ============================================
// COMMON API RESPONSE
// ============================================

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const STUDENT_APPLICATION_ENDPOINT = "/student-applications";

// ============================================
// COMMON APPLICATION FORM TYPES & INITIAL DATA
// ============================================

export interface ApplicationAddress {
  village: string;
  postOffice: string;
  postCode: string;
  upazila: string;
  district: string;
}

export interface ApplicationFormData {
  name: string;
  dateOfBirth: string;
  gender: "MALE" | "FEMALE" | "OTHER" | "";
  fatherName: string;
  fatherOccupation: string;
  fatherNationalId: string;
  motherName: string;
  motherOccupation: string;
  guardianMobile: string;
  yearlyFamilyIncome: string;
  presentAddress: ApplicationAddress;
  permanentAddress: ApplicationAddress;
  isPermanentAddressSame: boolean;
  previousInstitution: string;
  previousClass: string;
  previousRoll: string;
  previousRegistrationNumber: string;
  previousGPA: string;
}

export const emptyAddress: ApplicationAddress = {
  village: "",
  postOffice: "",
  postCode: "",
  upazila: "",
  district: "",
};

export const initialApplicationForm: ApplicationFormData = {
  name: "",
  dateOfBirth: "",
  gender: "",
  fatherName: "",
  fatherOccupation: "",
  fatherNationalId: "",
  motherName: "",
  motherOccupation: "",
  guardianMobile: "",
  yearlyFamilyIncome: "",
  presentAddress: { ...emptyAddress },
  permanentAddress: { ...emptyAddress },
  isPermanentAddressSame: false,
  previousInstitution: "",
  previousClass: "",
  previousRoll: "",
  previousRegistrationNumber: "",
  previousGPA: "",
};

export type CorrectionApplication = {
  name?: string | null;
  dateOfBirth?: string | number | null;
  gender?: ApplicationFormData["gender"] | null;
  fatherName?: string | null;
  fatherOccupation?: string | null;
  fatherNationalId?: string | null;
  motherName?: string | null;
  motherOccupation?: string | null;
  guardianMobile?: string | null;
  yearlyFamilyIncome?: string | number | null;
  presentAddress?: ApplicationFormData["presentAddress"] | null;
  permanentAddress?: ApplicationFormData["permanentAddress"] | null;
  isPermanentAddressSame?: boolean | null;
  previousInstitution?: string | null;
  previousClass?: string | null;
  previousRoll?: string | null;
  previousRegistrationNumber?: string | null;
  previousGPA?: string | number | null;
  photo?: {
    url?: string | null;
    publicId?: string | null;
    documentType?: string;
    label?: string;
  } | null;
};

// ============================================
// PUBLIC STUDENT API — PAYLOADS
// ============================================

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

// ============================================
// PUBLIC STUDENT API — RESPONSE TYPES
// ============================================

export interface StudentApplicationSubmissionResponse {
  applicationNumber: string;
  status: StudentApplicationStatus;
}

// ============================================
// APPLICATION STATUS
// ============================================

export type StudentApplicationStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "CORRECTION_REQUIRED"
  | "RESUBMITTED"
  | "APPROVED"
  | "REJECTED";

// ============================================
// PUBLIC STUDENT API — METHODS
// ============================================

/**
 * Fetch public page admission programme
 * @param payload
 * @returns
 */
export const getPublicAdmissionProgrammes = async () => {
  const response = await axiosInstance.get<ApiResponse<unknown>>(
    `${STUDENT_APPLICATION_ENDPOINT}/public`,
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
 * Verify the applicant's email OTP.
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
 *
 * FormData carries the photograph and supporting documents.
 */
export const createStudentApplication = async (payload: FormData) => {
  const response = await axiosInstance.post<
    ApiResponse<StudentApplicationSubmissionResponse>
  >(STUDENT_APPLICATION_ENDPOINT, payload);

  return response.data;
};

/**
 * Request OTP to access the correction workflow.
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
