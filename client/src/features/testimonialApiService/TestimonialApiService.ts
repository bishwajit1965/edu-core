import axiosInstance from "../../lib/axios.js";

// ================= CONSTANTS IMPORTED  =================

import type {
  TestimonialStatus,
  TestimonialSubjectType,
  TestimonialReviewAction,
} from "../../constants/testimonialConstants.js";

// ================= INTERFACES =================

export interface ITestimonialStudentPhoto {
  url: string;
  publicId: string;
}

export interface ITestimonialStudentSnapshot {
  name: string;
  dateOfBirth?: string | null;
  gender?: string;
  studentEmail?: string;
  birthRegistrationNumber?: string;
  fatherName: string;
  fatherOccupation?: string;
  motherName: string;
  motherOccupation?: string;
  studentId: string;
  roll: string;
  registrationNumber: string;
  className: string;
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
  admissionDate?: string | null;
  leavingDate?: string | null;
  photo?: ITestimonialStudentPhoto | null;
}

export interface ITestimonialSubject {
  subjectCode: string;
  subjectName: string;
  subjectType: TestimonialSubjectType;
}

export interface ITestimonialApproval {
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  remarks?: string;
}

export interface ITestimonialReviewHistory {
  action: TestimonialReviewAction;
  performedBy: string;
  remarks?: string;
  performedAt: string;
}

export interface ITestimonialIssuedDocument {
  url: string;
  publicId: string;
  resourceType: "raw";
  format?: string;
  size?: number;
  issuedAt?: string;
  issuedBy?: string;
}

export interface ITestimonial {
  _id: string;
  student?: string;
  studentSnapshot: ITestimonialStudentSnapshot;
  subjects: ITestimonialSubject[];
  purpose: string;
  testimonialContent: string;
  status: TestimonialStatus;
  approval?: ITestimonialApproval;
  reviewHistory: ITestimonialReviewHistory[];
  isPublished: boolean;
  publishedAt?: string | null;
  publishedBy?: string | null;
  serialNumber?: string | null;
  issuedDocument?: ITestimonialIssuedDocument | null;
  securityCodeHash?: string;
  cancelledAt?: string | null;
  cancelledBy?: string | null;
  cancellationReason?: string;
  revokedAt?: string | null;
  revokedBy?: string | null;
  revocationReason?: string;
  isDeleted: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TestimonialPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TestimonialListResponse {
  testimonials: ITestimonial[];
  pagination: TestimonialPagination;
}

export interface TestimonialListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: TestimonialStatus;
  isPublished?: boolean;
}

export interface CreateTestimonialPayload {
  studentId: string;
  academicSession: string;
  purpose: string;
  testimonialContent: string;
  examination?: string;
  result?: string;
  leavingDate?: string | null;
}

export interface UpdateTestimonialPayload {
  purpose?: string;
  testimonialContent?: string;
}

export interface TestimonialRemarksPayload {
  remarks: string;
}

export interface TestimonialReasonPayload {
  reason: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ================= ENDPOINT =================

const TESTIMONIAL_ENDPOINT = "/testimonials";

// ================= ADMIN API =================

// 1️⃣ Get all testimonials
export const getAllTestimonials = async (
  params: TestimonialListParams = {},
): Promise<TestimonialListResponse> => {
  const response = await axiosInstance.get<
    ApiResponse<TestimonialListResponse>
  >(TESTIMONIAL_ENDPOINT, { params });

  return response.data.data;
};

// 2️⃣ Get testimonial by ID
export const getTestimonialById = async (id: string): Promise<ITestimonial> => {
  const response = await axiosInstance.get<ApiResponse<ITestimonial>>(
    `${TESTIMONIAL_ENDPOINT}/${id}`,
  );

  return response.data.data;
};

// Issue / retrieve the official testimonial PDF
export const issueTestimonialPdf = async (
  id: string,
): Promise<ITestimonialIssuedDocument> => {
  const response = await axiosInstance.get<
    ApiResponse<ITestimonialIssuedDocument>
  >(`${TESTIMONIAL_ENDPOINT}/${id}/pdf`);

  return response.data.data;
};

// 3️⃣ Create testimonial
export const createTestimonial = async (
  payload: CreateTestimonialPayload,
): Promise<ITestimonial> => {
  const response = await axiosInstance.post<ApiResponse<ITestimonial>>(
    TESTIMONIAL_ENDPOINT,
    payload,
  );

  return response.data.data;
};

// 4️⃣ Update testimonial
export const updateTestimonial = async (
  id: string,
  payload: UpdateTestimonialPayload,
): Promise<ITestimonial> => {
  const response = await axiosInstance.patch<ApiResponse<ITestimonial>>(
    `${TESTIMONIAL_ENDPOINT}/${id}`,
    payload,
  );

  return response.data.data;
};

// 5️⃣ Submit for Principal's review
export const submitTestimonial = async (id: string): Promise<ITestimonial> => {
  const response = await axiosInstance.patch<ApiResponse<ITestimonial>>(
    `${TESTIMONIAL_ENDPOINT}/${id}/submit`,
  );

  return response.data.data;
};

// 6️⃣ Approve testimonial ✓
export const approveTestimonial = async (
  id: string,
  payload: TestimonialRemarksPayload,
): Promise<ITestimonial> => {
  const response = await axiosInstance.patch<ApiResponse<ITestimonial>>(
    `${TESTIMONIAL_ENDPOINT}/${id}/approve`,
    payload,
  );

  return response.data.data;
};

// 7️⃣ Return for correction
export const returnTestimonial = async (
  id: string,
  payload: TestimonialRemarksPayload,
): Promise<ITestimonial> => {
  const response = await axiosInstance.patch<ApiResponse<ITestimonial>>(
    `${TESTIMONIAL_ENDPOINT}/${id}/return`,
    payload,
  );

  return response.data.data;
};

// 8️⃣ Reject testimonial
export const rejectTestimonial = async (
  id: string,
  payload: TestimonialRemarksPayload,
): Promise<ITestimonial> => {
  const response = await axiosInstance.patch<ApiResponse<ITestimonial>>(
    `${TESTIMONIAL_ENDPOINT}/${id}/reject`,
    payload,
  );

  return response.data.data;
};

// 9️⃣ Publish testimonial
export const publishTestimonial = async (id: string): Promise<ITestimonial> => {
  const response = await axiosInstance.patch<ApiResponse<ITestimonial>>(
    `${TESTIMONIAL_ENDPOINT}/${id}/publish`,
  );

  return response.data.data;
};

// 🔟 Unpublish testimonial
export const unpublishTestimonial = async (
  id: string,
): Promise<ITestimonial> => {
  const response = await axiosInstance.patch<ApiResponse<ITestimonial>>(
    `${TESTIMONIAL_ENDPOINT}/${id}/unpublish`,
  );

  return response.data.data;
};

// 1️⃣1️⃣ Cancel testimonial
export const cancelTestimonial = async (
  id: string,
  payload: TestimonialReasonPayload,
): Promise<ITestimonial> => {
  const response = await axiosInstance.patch<ApiResponse<ITestimonial>>(
    `${TESTIMONIAL_ENDPOINT}/${id}/cancel`,
    payload,
  );

  return response.data.data;
};

// 1️⃣2️⃣ Revoke testimonial
export const revokeTestimonial = async (
  id: string,
  payload: TestimonialReasonPayload,
): Promise<ITestimonial> => {
  const response = await axiosInstance.patch<ApiResponse<ITestimonial>>(
    `${TESTIMONIAL_ENDPOINT}/${id}/revoke`,
    payload,
  );

  return response.data.data;
};

// 1️⃣3️⃣ Soft delete testimonial
export const softDeleteTestimonial = async (
  id: string,
): Promise<ITestimonial> => {
  const response = await axiosInstance.delete<ApiResponse<ITestimonial>>(
    `${TESTIMONIAL_ENDPOINT}/${id}`,
  );
  return response.data.data;
};
