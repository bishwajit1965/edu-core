import mongoose from "mongoose";
import AppError from "../../errors/AppError.js";
import Gallery from "./gallery.model.js";
import { replaceMedia, deleteRecordMedia } from "../media/media.service.js";
import type { IGalleryImage } from "./gallery.interface.js";
import { GALLERY_GROUP, GALLERY_GROUP_VALUES } from "./gallery.constant.js";

// Create Gallery
const createGalleryService = async (
  payload: {
    title: string;
    description?: string;
    group: (typeof GALLERY_GROUP)[keyof typeof GALLERY_GROUP];
    images: IGalleryImage[];
  },
  userId?: string,
) => {
  const gallery = await Gallery.create({
    ...payload,
    ...(userId ? { createdBy: userId } : {}),
  });

  return gallery;
};

// Get all Gallery records (Admin)
const getAllGalleryService = async () => {
  return await Gallery.find({
    isDeleted: false,
  }).sort({ createdAt: -1 });
};

// Get Gallery by ID (Admin)
const getGalleryByIdService = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid gallery id");
  }

  const gallery = await Gallery.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!gallery) {
    throw new AppError(404, "Gallery not found");
  }

  return gallery;
};

// Public Gallery
// const getPublicGalleryService = async (group?: string) => {
//   const filter: {
//     isPublished: boolean;
//     isDeleted: boolean;
//     group?: (typeof GALLERY_GROUP)[keyof typeof GALLERY_GROUP];
//   } = {
//     isPublished: true,
//     isDeleted: false,
//   };

//   if (group) {
//     if (
//       !GALLERY_GROUP_VALUES.includes(
//         group as (typeof GALLERY_GROUP_VALUES)[number],
//       )
//     ) {
//       throw new AppError(400, "Invalid gallery group");
//     }

//     filter.group = group as (typeof GALLERY_GROUP)[keyof typeof GALLERY_GROUP];
//   }

//   return await Gallery.find(filter).sort({ createdAt: -1 }).lean();
// };

// Public Gallery
const getPublicGalleryService = async (
  group?: string,
  page = 1,
  limit = 12,
) => {
  const filter: {
    isPublished: boolean;
    isDeleted: boolean;
    group?: (typeof GALLERY_GROUP)[keyof typeof GALLERY_GROUP];
  } = {
    isPublished: true,
    isDeleted: false,
  };

  if (group) {
    if (
      !GALLERY_GROUP_VALUES.includes(
        group as (typeof GALLERY_GROUP_VALUES)[number],
      )
    ) {
      throw new AppError(400, "Invalid gallery group");
    }

    filter.group = group as (typeof GALLERY_GROUP)[keyof typeof GALLERY_GROUP];
  }

  const skip = (page - 1) * limit;

  const [galleries, total] = await Promise.all([
    Gallery.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),

    Gallery.countDocuments(filter),
  ]);

  return {
    galleries,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Update Gallery with image synchronization
const updateGalleryService = async (
  id: string,
  payload: {
    title?: string;
    description?: string;
    group?: (typeof GALLERY_GROUP)[keyof typeof GALLERY_GROUP];
    images?: IGalleryImage[];
  },
  userId?: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid gallery id");
  }

  const oldGallery = await Gallery.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!oldGallery) {
    throw new AppError(404, "Gallery not found");
  }

  const oldImages = oldGallery.images;

  const updatedGallery = await Gallery.findOneAndUpdate(
    { _id: id, isDeleted: false },
    {
      ...payload,
      updatedBy: userId,
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedGallery) {
    throw new AppError(404, "Gallery not found");
  }

  // Delete old images no longer referenced by the updated record.
  if (payload.images) {
    await replaceMedia(oldImages, updatedGallery.images);
  }

  return updatedGallery;
};

// Publish / Unpublish
const updateGalleryStatusService = async (
  id: string,
  isPublished: boolean,
  userId?: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid gallery id");
  }

  const gallery = await Gallery.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isPublished, updatedBy: userId },
    { new: true, runValidators: true },
  );

  if (!gallery) {
    throw new AppError(404, "Gallery not found");
  }

  return gallery;
};

// Soft Delete — Preserve Cloudinary images for restoration
const softDeleteGalleryService = async (id: string, userId?: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid gallery id");
  }

  const gallery = await Gallery.findOneAndUpdate(
    { _id: id, isDeleted: false },
    {
      isDeleted: true,
      isPublished: false,
      updatedBy: userId,
    },
    { new: true, runValidators: true },
  );

  if (!gallery) {
    throw new AppError(404, "Gallery not found");
  }

  return gallery;
};

// Restore
const restoreGalleryService = async (id: string, userId?: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid gallery id");
  }

  const gallery = await Gallery.findOneAndUpdate(
    { _id: id, isDeleted: true },
    {
      isDeleted: false,
      isPublished: false,
      updatedBy: userId,
    },
    { new: true, runValidators: true },
  );

  if (!gallery) {
    throw new AppError(404, "Deleted gallery not found");
  }

  return gallery;
};

// Permanent Delete — Remove Cloudinary images
const permanentlyDeleteGalleryService = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid gallery id");
  }

  const gallery = await Gallery.findOne({
    _id: id,
    isDeleted: true,
  });

  if (!gallery) {
    throw new AppError(404, "Deleted gallery not found");
  }

  await deleteRecordMedia(gallery.images);

  await Gallery.deleteOne({ _id: id });

  return gallery;
};

export const GalleryService = {
  createGalleryService,
  getAllGalleryService,
  getGalleryByIdService,
  getPublicGalleryService,
  updateGalleryService,
  updateGalleryStatusService,
  softDeleteGalleryService,
  restoreGalleryService,
  permanentlyDeleteGalleryService,
};
