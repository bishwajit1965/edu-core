import { type AcademicProgrammeLevel } from "../../constants";
import axiosInstance from "../../lib/axios";

export interface IAcademicProgramme {
  _id: string;
  name: string;
  code: string;
  level: AcademicProgrammeLevel;
  description?: string;

  isActive: boolean;
  isDeleted: boolean;
  createdBy?: string;
  updatedBy?: string;
  revokedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAcademicProgrammePayload {
  name: string;
  code: string;
  level: AcademicProgrammeLevel;
  description?: string;
}

export interface UpdateAcademicProgrammePayload {
  name?: string;
  code?: string;
  level?: AcademicProgrammeLevel;
  description?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ===================ACADEMIC PROGRAMME ENDPOINT ========================

const ACADEMIC_PROGRAMME_ENDPOINT = "/academic-programmes";

// ===================ADMIN APIs DEFINED =================================

// GET ALL ACADEMIC PROGRAMMES
export const getAllAcademicProgrammes = async (): Promise<
  IAcademicProgramme[]
> => {
  const response = await axiosInstance.get<ApiResponse<IAcademicProgramme[]>>(
    ACADEMIC_PROGRAMME_ENDPOINT,
  );
  return response.data.data;
};

// GET SINGLE ACADEMIC PROGRAMME
export const getAcademicProgrammeById = async (
  id: string,
): Promise<IAcademicProgramme> => {
  const response = await axiosInstance.get<ApiResponse<IAcademicProgramme>>(
    `${ACADEMIC_PROGRAMME_ENDPOINT}/${id}`,
  );
  return response.data.data;
};

// CREATE ACADEMIC PROGRAMMES
export const createAcademicProgramme = async (
  payload: CreateAcademicProgrammePayload,
): Promise<IAcademicProgramme> => {
  const response = await axiosInstance.post<ApiResponse<IAcademicProgramme>>(
    ACADEMIC_PROGRAMME_ENDPOINT,
    payload,
  );
  return response.data.data;
};

// UPDATE ACADEMIC PROGRAMME
export const updateAcademicProgramme = async (
  id: string,
  payload: UpdateAcademicProgrammePayload,
): Promise<IAcademicProgramme> => {
  const response = await axiosInstance.patch<ApiResponse<IAcademicProgramme>>(
    `${ACADEMIC_PROGRAMME_ENDPOINT}/${id}`,
    payload,
  );
  return response.data.data;
};

// ACTIVATE / DEACTIVATE ACADEMIC PROGRAMME
export const updateAcademicProgrammeStatus = async (
  id: string,
  isActive: boolean,
): Promise<IAcademicProgramme> => {
  const response = await axiosInstance.patch<ApiResponse<IAcademicProgramme>>(
    `${ACADEMIC_PROGRAMME_ENDPOINT}/${id}/status`,
    { isActive },
  );
  return response.data.data;
};

// SOFT-DELETE ACADEMIC PROGRAMME
export const deleteAcademicProgramme = async (
  id: string,
): Promise<IAcademicProgramme> => {
  const response = await axiosInstance.delete<ApiResponse<IAcademicProgramme>>(
    `${ACADEMIC_PROGRAMME_ENDPOINT}/${id}`,
  );
  return response.data.data;
};

// REVOKE SOFT-DELETED ACADEMIC PROGRAMME
export const revokeAcademicProgramme = async (
  id: string,
): Promise<IAcademicProgramme> => {
  const response = await axiosInstance.patch<ApiResponse<IAcademicProgramme>>(
    `${ACADEMIC_PROGRAMME_ENDPOINT}/${id}/revoke`,
  );
  return response.data.data;
};
