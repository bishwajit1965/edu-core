import { Types } from "mongoose";
import { GALLERY_GROUP } from "./gallery.constant";

export interface IGalleryImage {
  name: string;
  url: string;
  publicId: string;
  resourceType: "image";
  format: string;
  size: number;
}

export interface IGallery {
  title: string;
  description: string;
  group: (typeof GALLERY_GROUP)[keyof typeof GALLERY_GROUP];
  images: IGalleryImage[];
  isPublished: boolean;
  isDeleted: boolean;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}
