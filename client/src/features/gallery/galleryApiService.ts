import axiosInstance from "../../lib/axios.js";

// ================= INTERFACES =================
import type { GalleryGroup } from "../../constants/gallery.constant.js";

export interface IGalleryImage {
  name: string;
  url: string;
  publicId: string;
  resourceType: "image";
  format?: string;
  size?: number;
}

export interface GalleryPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicGalleryResponse {
  galleries: IGallery[];
  pagination: GalleryPagination;
}

export interface IGallery {
  _id: string;
  title: string;
  description: string;
  group: GalleryGroup;
  images: IGalleryImage[];
  isPublished: boolean;
  isDeleted: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateGalleryPayload {
  title: string;
  description: string;
  group: GalleryGroup;
}

export interface UpdateGalleryPayload {
  title?: string;
  description?: string;
  group?: GalleryGroup;
  images?: IGalleryImage[];
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ================= ENDPOINT =================

const GALLERY_ENDPOINT = "/gallery-images";

// ================= FORM DATA HELPER =================

const buildGalleryFormData = (
  payload: CreateGalleryPayload | UpdateGalleryPayload,
  files: File[] = [],
): FormData => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined) {
      formData.append(
        key,
        key === "images" ? JSON.stringify(value) : String(value),
      );
    }
  });

  files.forEach((file) => {
    formData.append("files", file);
  });

  return formData;
};

// ================= ADMIN API =================

// Get all galleries
export const getAllGallery = async (): Promise<IGallery[]> => {
  const response =
    await axiosInstance.get<ApiResponse<IGallery[]>>(GALLERY_ENDPOINT);

  return response.data.data;
};

// Get gallery by ID
export const getGalleryById = async (id: string): Promise<IGallery> => {
  const response = await axiosInstance.get<ApiResponse<IGallery>>(
    `${GALLERY_ENDPOINT}/${id}`,
  );

  return response.data.data;
};

// Create gallery
export const createGallery = async (
  payload: CreateGalleryPayload,
  files: File[] = [],
): Promise<IGallery> => {
  const response = await axiosInstance.post<ApiResponse<IGallery>>(
    GALLERY_ENDPOINT,
    buildGalleryFormData(payload, files),
  );

  return response.data.data;
};

// Update gallery
export const updateGallery = async (
  id: string,
  payload: UpdateGalleryPayload,
  files: File[] = [],
): Promise<IGallery> => {
  const response = await axiosInstance.patch<ApiResponse<IGallery>>(
    `${GALLERY_ENDPOINT}/${id}`,
    buildGalleryFormData(payload, files),
  );

  return response.data.data;
};

// Publish / Unpublish gallery
export const updateGalleryStatus = async (
  id: string,
  isPublished: boolean,
): Promise<IGallery> => {
  const response = await axiosInstance.patch<ApiResponse<IGallery>>(
    `${GALLERY_ENDPOINT}/${id}/status`,
    { isPublished },
  );

  return response.data.data;
};

// Soft delete gallery
export const softDeleteGallery = async (id: string): Promise<IGallery> => {
  const response = await axiosInstance.delete<ApiResponse<IGallery>>(
    `${GALLERY_ENDPOINT}/${id}`,
  );

  return response.data.data;
};

// Restore gallery
export const restoreGallery = async (id: string): Promise<IGallery> => {
  const response = await axiosInstance.patch<ApiResponse<IGallery>>(
    `${GALLERY_ENDPOINT}/${id}/restore`,
  );

  return response.data.data;
};

// Permanently delete gallery
export const permanentlyDeleteGallery = async (
  id: string,
): Promise<IGallery> => {
  const response = await axiosInstance.delete<ApiResponse<IGallery>>(
    `${GALLERY_ENDPOINT}/${id}/permanent`,
  );

  return response.data.data;
};

// ================= PUBLIC API =================

export const getPublicGallery = async (
  group?: GalleryGroup,
  page = 1,
  limit = 12,
): Promise<PublicGalleryResponse> => {
  const response = await axiosInstance.get<ApiResponse<PublicGalleryResponse>>(
    `${GALLERY_ENDPOINT}/public`,
    {
      params: { group, page, limit },
    },
  );

  return response.data.data;
};

// Get published galleries
// export const getPublicGallery = async (
//   group?: GalleryGroup,
//   page = 1,
//   limit = 12,
// ): Promise<IGallery[]> => {
//   const response = await axiosInstance.get<ApiResponse<IGallery[]>>(
//     `${GALLERY_ENDPOINT}/public`,
//     {
//       params: group ? { group, page, limit } : undefined,
//     },
//   );

//   return response.data.data;
// };
