import type { IClassRoutineStatus } from "../../constants";
import axiosInstance from "../../lib/axios";

const CLASS_ROUTINE_ENDPOINT = "/class-routines";

export interface MediaReference {
  url: string;
  publicId: string;
  resourceType: "image" | "raw";
  format: string;
  bytes: number;
}
export interface IClassRoutine {
  _id: string;
  title: string;
  academicSession: string;
  academicProgramme: {
    _id: string;
    name: string;
    code: string;
  };
  routineFile: MediaReference;

  effectiveDate: string;
  expiryDate?: string;

  comment?: string;

  status: IClassRoutineStatus;

  withdrawnAt?: string;
  withdrawalReason?: string;
  withdrawnBy?: string;

  isDeleted: boolean;

  createdBy?: string;
  updatedBy?: string;
}

export interface ClassRoutineFormData {
  title: string;
  academicSession: string;
  academicProgramme: string;
  effectiveDate: string;
  expiryDate?: string;
  comment?: string;
  routineFile?: File;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const ClassRoutineAdminApi = {
  getAllClassRoutines: async (): Promise<IClassRoutine[]> => {
    const response = await axiosInstance.get<ApiResponse<IClassRoutine[]>>(
      CLASS_ROUTINE_ENDPOINT,
    );
    return response.data.data;
  },

  getSingleClassRoutine: async (id: string): Promise<IClassRoutine> => {
    const response = await axiosInstance.get<ApiResponse<IClassRoutine>>(
      `${CLASS_ROUTINE_ENDPOINT}/${id}`,
    );
    return response.data.data;
  },

  createClassRoutine: async (
    payload: ClassRoutineFormData,
  ): Promise<IClassRoutine> => {
    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        formData.append(key, value);
      }
    });

    const response = await axiosInstance.post<ApiResponse<IClassRoutine>>(
      CLASS_ROUTINE_ENDPOINT,
      formData,
    );

    return response.data.data;
  },

  updateClassRoutine: async (
    id: string,
    payload: Partial<ClassRoutineFormData>,
  ): Promise<IClassRoutine> => {
    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined) {
        formData.append(key, value);
      }
    });

    const response = await axiosInstance.patch<ApiResponse<IClassRoutine>>(
      `${CLASS_ROUTINE_ENDPOINT}/${id}`,
      formData,
    );

    return response.data.data;
  },

  updateClassRoutineStatus: async (
    id: string,
    status: "DRAFT" | "PUBLISHED",
  ): Promise<IClassRoutine> => {
    const response = await axiosInstance.patch<ApiResponse<IClassRoutine>>(
      `${CLASS_ROUTINE_ENDPOINT}/${id}/status`,
      { status },
    );

    return response.data.data;
  },

  withdrawClassRoutine: async (
    id: string,
    withdrawalReason: string,
  ): Promise<IClassRoutine> => {
    const response = await axiosInstance.patch<ApiResponse<IClassRoutine>>(
      `${CLASS_ROUTINE_ENDPOINT}/${id}/withdraw`,
      { withdrawalReason },
    );

    return response.data.data;
  },

  deleteClassRoutine: async (id: string): Promise<IClassRoutine> => {
    const response = await axiosInstance.delete<ApiResponse<IClassRoutine>>(
      `${CLASS_ROUTINE_ENDPOINT}/${id}`,
    );

    return response.data.data;
  },
};
