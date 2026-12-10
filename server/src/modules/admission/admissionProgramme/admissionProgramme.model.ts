import { model, Schema } from "mongoose";
import { IAdmissionProgramme } from "./admissionProgramme.interface.js";
import { ADMISSION_DOCUMENT_TYPES } from "./admissionProgramme.constants.js";

const admissionDocumentRequirementSchema = new Schema(
  {
    documentType: {
      type: String,
      enum: ADMISSION_DOCUMENT_TYPES,
      required: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    isRequired: {
      type: Boolean,
      default: true,
    },
    allowedMimeTypes: {
      type: [String],
      required: true,
      default: ["application/pdf", "image/jpeg", "image/png"],
    },
    maxSizeInMB: {
      type: Number,
      required: true,
      default: 2,
      min: 1,
    },
  },
  { _id: true },
);

const admissionEligibilitySchema = new Schema(
  {
    minimumAge: {
      type: Number,
      min: 0,
    },
    maximumAge: {
      type: Number,
      min: 0,
    },
    previousQualification: {
      type: String,
      trim: true,
    },
    minimumGPA: {
      type: Number,
      min: 0,
      max: 5,
    },
  },
  { _id: false },
);

const admissionProgrammeSchema = new Schema<IAdmissionProgramme>(
  {
    academicProgramme: {
      type: Schema.Types.ObjectId,
      ref: "AcademicProgramme",
      required: true,
    },
    academicSession: {
      type: String,
      required: true,
      trim: true,
    },
    applicationStartDate: {
      type: Date,
      required: true,
    },
    applicationEndDate: {
      type: Date,
      required: true,
    },
    isAdmissionOpen: {
      type: Boolean,
      default: false,
    },
    eligibility: {
      type: admissionEligibilitySchema,
      default: () => ({}),
    },
    requiredDocuments: {
      type: [admissionDocumentRequirementSchema],
      default: [],
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  },
);

admissionProgrammeSchema.index(
  { academicProgramme: 1, academicSession: 1 },
  {
    unique: true,
    partialFilterExpression: { isDeleted: false },
  },
);

export const AdmissionProgramme = model<IAdmissionProgramme>(
  "AdmissionProgramme",
  admissionProgrammeSchema,
);
