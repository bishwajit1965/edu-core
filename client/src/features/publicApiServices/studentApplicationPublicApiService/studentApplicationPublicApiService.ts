import axiosInstance from "../../../lib/axios.js";

// ============================================
// COMMON API RESPONSE
// ============================================

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const STUDENT_APPLICATION_ENDPOINT = "/student-applications";

const STUDENT_APPLICATION_PREFILL = "/student-applications/student";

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
 * Fetch student data for application form pre-fill
 */

export const getStudentIfExistsToPrefill = async (email: string) => {
  const response = await axiosInstance.get<ApiResponse<unknown>>(
    `${STUDENT_APPLICATION_PREFILL}`,
    {
      params: { email },
    },
  );
  return response.data.data;
};

/**
 * Fetch public page admission programme
 * @param payload
 * @returns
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
