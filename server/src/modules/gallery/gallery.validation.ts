import { z } from "zod";
import { GALLERY_GROUP_VALUES } from "./gallery.constant.js";

const galleryImageValidationSchema = z.object({
  name: z.string().trim().min(1, "Image name is required"),
  url: z.string().url("Invalid image URL"),
  publicId: z.string().min(1, "Cloudinary public ID is required"),
  resourceType: z.literal("image"),
  format: z.string().optional(),
  size: z.number().nonnegative().optional(),
});

export const createGalleryValidationSchema = z.object({
  title: z.string().trim().min(1, "Gallery title is required"),
  description: z.string().trim().optional().default(""),
  group: z.enum(GALLERY_GROUP_VALUES),
  images: z
    .array(galleryImageValidationSchema)
    .min(1, "At least one image is required"),
});

export const updateGalleryValidationSchema =
  createGalleryValidationSchema.partial();
