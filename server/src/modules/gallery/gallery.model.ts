import { model, Schema } from "mongoose";
import { IGallery, IGalleryImage } from "./gallery.interface.js";
import { GALLERY_GROUP_VALUES } from "./gallery.constant.js";

const galleryImageSchema = new Schema<IGalleryImage>(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    resourceType: { type: String, enum: ["image"], required: true },
    format: { type: String },
    size: { type: Number },
  },
  { _id: false },
);

const gallerySchema = new Schema<IGallery>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    group: {
      type: String,
      enum: GALLERY_GROUP_VALUES,
      required: true,
    },
    images: {
      type: [galleryImageSchema],
      validate: {
        validator: (images: IGalleryImage[]) => images.length > 0,
        message: "At least one image is required",
      },
    },
    isPublished: { type: Boolean, default: false },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

gallerySchema.index({ group: 1, isPublished: 1, isDeleted: 1 });
gallerySchema.index({ createdAt: -1 });

const Gallery = model<IGallery>("Gallery", gallerySchema);

export default Gallery;
