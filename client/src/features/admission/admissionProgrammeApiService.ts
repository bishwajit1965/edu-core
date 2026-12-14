import axiosInstance from "../../lib/axios";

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
export interface IAdmissionProgramme {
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

// CREATE PAYLOAD
export interface CreateAdmissionProgrammePayload {
  academicProgramme: string;
  academicSession: string;

  applicationStartDate: string;
  applicationEndDate: string;
  isAdmissionOpen: boolean;

  eligibility?: IAdmissionEligibility;
  requiredDocuments?: Omit<IAdmissionDocumentRequirement, "_id">[];
}

// UPDATE PAYLOAD
export interface UpdateAdmissionProgrammePayload {
  academicProgramme?: string;
  academicSession?: string;

  applicationStartDate?: string;
  applicationEndDate?: string;
  isAdmissionOpen?: boolean;

  eligibility?: IAdmissionEligibility;
  requiredDocuments?: Omit<IAdmissionDocumentRequirement, "_id">[];
}

// API RESPONSE
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// =================== ADMISSION PROGRAMME ENDPOINT ========================

const ADMISSION_PROGRAMME_ENDPOINT = "/admission-programmes";

// =================== ADMIN APIs DEFINED =================================

// CREATE ADMISSION PROGRAMME
export const createAdmissionProgramme = async (
  payload: CreateAdmissionProgrammePayload,
): Promise<IAdmissionProgramme> => {
  const response = await axiosInstance.post<ApiResponse<IAdmissionProgramme>>(
    ADMISSION_PROGRAMME_ENDPOINT,
    payload,
  );
  return response.data.data;
};

// GET SINGLE ADMISSION PROGRAMME
export const getAdmissionProgrammeById = async (
  id: string,
): Promise<IAdmissionProgramme> => {
  const response = await axiosInstance.get<ApiResponse<IAdmissionProgramme>>(
    `${ADMISSION_PROGRAMME_ENDPOINT}/${id}`,
  );
  return response.data.data;
};

// GET ALL ADMISSION PROGRAMMES
export const getAllAdmissionProgrammes = async (): Promise<
  IAdmissionProgramme[]
> => {
  const response = await axiosInstance.get<ApiResponse<IAdmissionProgramme[]>>(
    ADMISSION_PROGRAMME_ENDPOINT,
  );
  return response.data.data;
};

// UPDATE ADMISSION PROGRAMME
export const updateAdmissionProgramme = async (
  id: string,
  payload: UpdateAdmissionProgrammePayload,
): Promise<IAdmissionProgramme> => {
  const response = await axiosInstance.patch<ApiResponse<IAdmissionProgramme>>(
    `${ADMISSION_PROGRAMME_ENDPOINT}/${id}`,
    payload,
  );
  return response.data.data;
};

// OPEN OR CLOSE ADMISSION (TOGGLER)
export const updateAdmissionProgrammeStatus = async (
  id: string,
  isAdmissionOpen: boolean,
): Promise<IAdmissionProgramme> => {
  const response = await axiosInstance.patch<ApiResponse<IAdmissionProgramme>>(
    `${ADMISSION_PROGRAMME_ENDPOINT}/${id}/status`,
    { isAdmissionOpen },
  );
  return response.data.data;
};

// SOFT DELETE ADMISSION PROGRAMME
export const deleteAdmissionProgramme = async (
  id: string,
): Promise<IAdmissionProgramme> => {
  const response = await axiosInstance.delete<ApiResponse<IAdmissionProgramme>>(
    `${ADMISSION_PROGRAMME_ENDPOINT}/${id}`,
  );
  return response.data.data;
};
