import axiosInstance from "../../../../lib/axios.js";

export interface IAcademicProgrammeOption {
  _id: string;
  name: string;
  code: string;
  level: string;
  description?: string;
  isActive: boolean;
  isDeleted: boolean;
}

export interface IAdmissionDocumentRequirement {
  _id: string;
  documentType: string;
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

// RESPONSE INTERFACE
export interface IPublicAdmissionProgramme {
  _id: string;
  academicProgramme: IAcademicProgrammeOption;
  academicSession: string;

  applicationStartDate: string;
  applicationEndDate: string;
  isAdmissionOpen: boolean;

  eligibility: IAdmissionEligibility;
  requiredDocuments: IAdmissionDocumentRequirement[];

  isDeleted: boolean;
  createdBy?: string;
  updatedBy?: string;

  createdAt?: string;
  updatedAt?: string;
}

// API RESPONSE
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ================ PUBLIC ADMISSION PROGRAMME ENDPOINT ================

const ADMISSION_PROGRAMME_ENDPOINT = "/admission-programmes/public";

// ================ PUBLIC API DEFINED ================

// GET ALL PUBLIC ADMISSION PROGRAMMES

export const getAllPublicAdmissionProgrammes = async (): Promise<
  IPublicAdmissionProgramme[]
> => {
  const response = await axiosInstance.get<
    ApiResponse<IPublicAdmissionProgramme[]>
  >(ADMISSION_PROGRAMME_ENDPOINT);

  return response.data.data;
};
