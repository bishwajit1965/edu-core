// import axiosInstance from "../../lib/axios";
// import type { StudentApplicationStatus } from "../publicApiServices/studentApplicationPublicApiService/studentApplicationPublicApiService.js";

// /** ========================================================
// / * THIS FILE IS FOR ADMIN PANEL -> STUDENT MANAGEMENT PAGE
// / * ========================================================*/

// // ===================== TYPES =====================
// export interface IApplicationAddress {
//   village: string;
//   postOffice: string;
//   postCode: string;
//   upazila: string;
//   district: string;
// }

// export interface IStudentApplicationDocument {
//   documentType: string;
//   label: string;
//   url: string;
//   publicId: string;
//   resourceType: "image" | "raw";
//   format?: string;
//   bytes?: number;
// }

// export interface IApplicationReviewHistory {
//   status: StudentApplicationStatus;
//   adminRemarks?: string;
//   correctionMessage?: string;
//   reviewedBy:
//     | string
//     | {
//         _id: string;
//         name: string;
//         email: string;
//       };
//   reviewedAt: string;
// }

// export interface IAcademicProgrammeInfo {
//   _id: string;
//   name: string;
//   code: string;
//   level: string;
// }

// export interface IAdmissionProgrammeInfo {
//   _id: string;
//   academicProgramme: IAcademicProgrammeInfo;
//   academicSession: string;
//   applicationStartDate: string;
//   applicationEndDate: string;
//   isAdmissionOpen: boolean;
// }

// export interface IStudentApplication {
//   _id: string;
//   applicationNumber: string;

//   admissionProgramme: IAdmissionProgrammeInfo | string;

//   name: string;
//   dateOfBirth: string;
//   gender: "MALE" | "FEMALE" | "OTHER";
//   studentEmail: string;
//   emailVerified: boolean;
//   photo: IStudentApplicationDocument;

//   existingStudent?:
//     | string
//     | {
//         _id: string;
//         studentId: string;
//       };

//   studentId?: string;

//   fatherName: string;
//   fatherOccupation: string;
//   fatherNationalId?: string;

//   motherName: string;
//   motherOccupation: string;

//   guardianMobile: string;
//   yearlyFamilyIncome?: number;

//   presentAddress: IApplicationAddress;
//   permanentAddress: IApplicationAddress;
//   isPermanentAddressSame: boolean;

//   previousInstitution: string;
//   previousClass: string;
//   previousRoll?: string;
//   previousRegistrationNumber?: string;
//   previousGPA?: number;

//   documents: IStudentApplicationDocument[];

//   status: StudentApplicationStatus;
//   adminRemarks?: string;
//   correctionMessage?: string;

//   reviewHistory: IApplicationReviewHistory[];

//   resubmissionCount: number;
//   lastResubmittedAt?: string;

//   reviewedBy?:
//     | {
//         _id: string;
//         name: string;
//         email: string;
//       }
//     | string;

//   reviewedAt?: string;

//   isDeleted: boolean;
//   createdAt?: string;
//   updatedAt?: string;
// }

// export interface IStudentApplicationPagination {
//   page: number;
//   limit: number;
//   total: number;
//   totalPages: number;
// }

// export interface IStudentApplicationListResponse {
//   meta: IStudentApplicationPagination;
//   applications: IStudentApplication[];
// }

// export interface IStudentApplicationQuery {
//   page?: number;
//   limit?: number;
//   status?: StudentApplicationStatus;
//   admissionProgramme?: string;
// }

// export interface ReviewStudentApplicationPayload {
//   status: StudentApplicationStatus;
//   adminRemarks?: string;
//   correctionMessage?: string;
// }

// interface ApiResponse<T> {
//   success: boolean;
//   message: string;
//   data: T;
// }

// // ===================== ENDPOINT =====================

// const STUDENT_APPLICATION_ENDPOINT = "/student-applications";

// // ===================== ADMIN APIs =====================

// // GET ALL STUDENT APPLICATIONS
// export const getAllStudentApplications = async (
//   params: IStudentApplicationQuery = {},
// ): Promise<IStudentApplicationListResponse> => {
//   const response = await axiosInstance.get<
//     ApiResponse<IStudentApplicationListResponse>
//   >(STUDENT_APPLICATION_ENDPOINT, {
//     params,
//   });

//   return response.data.data;
// };

// // GET SINGLE STUDENT APPLICATION
// export const getStudentApplicationById = async (
//   id: string,
// ): Promise<IStudentApplication> => {
//   const response = await axiosInstance.get<ApiResponse<IStudentApplication>>(
//     `${STUDENT_APPLICATION_ENDPOINT}/${id}`,
//   );

//   return response.data.data;
// };

// // REVIEW STUDENT APPLICATION
// export const reviewStudentApplication = async (
//   id: string,
//   payload: ReviewStudentApplicationPayload,
// ): Promise<IStudentApplication> => {
//   const response = await axiosInstance.patch<ApiResponse<IStudentApplication>>(
//     `${STUDENT_APPLICATION_ENDPOINT}/${id}/review`,
//     payload,
//   );

//   return response.data.data;
// };
