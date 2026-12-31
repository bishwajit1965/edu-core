import { model, Schema } from "mongoose";
import { STUDENT_APPLICATION_STATUSES } from "./studentApplication.constants.js";
import { IStudentApplication } from "./studentApplication.interface.js";

const applicationAddressSchema = new Schema(
  {
    village: { type: String, required: true, trim: true },
    postOffice: { type: String, required: true, trim: true },
    postCode: { type: String, required: true, trim: true },
    upazila: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const applicationDocumentSchema = new Schema(
  {
    documentType: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    resourceType: {
      type: String,
      enum: ["image", "raw"],
      required: true,
    },
    format: { type: String },
    bytes: { type: Number, min: 0 },
  },
  { _id: false },
);

const applicationReviewHistorySchema = new Schema(
  {
    status: {
      type: String,
      enum: STUDENT_APPLICATION_STATUSES,
      required: true,
    },
    adminRemarks: {
      type: String,
      trim: true,
    },
    correctionMessage: {
      type: String,
      trim: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reviewedAt: {
      type: Date,
      required: true,
    },
  },
  { _id: false },
);

const studentApplicationSchema = new Schema<IStudentApplication>(
  {
    applicationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    admissionProgramme: {
      type: Schema.Types.ObjectId,
      ref: "AdmissionProgramme",
      required: true,
    },

    // Applicant information
    name: {
      type: String,
      required: true,
      trim: true,
    },

    dateOfBirth: {
      type: Date,
      required: true,
    },
    gender: {
      type: String,
      enum: ["MALE", "FEMALE", "OTHER"],
      required: true,
    },
    studentEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    // Existing enrolled student reference (bona fide applicants)
    existingStudent: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      default: null,
    },
    studentId: {
      type: String,
      trim: true,
    },
    photo: {
      type: applicationDocumentSchema,
      required: true,
    },

    // Parents' information
    fatherName: {
      type: String,
      required: true,
      trim: true,
    },
    fatherOccupation: {
      type: String,
      required: true,
      trim: true,
    },
    fatherNationalId: {
      type: String,
      trim: true,
    },
    motherName: {
      type: String,
      required: true,
      trim: true,
    },
    motherOccupation: {
      type: String,
      required: true,
      trim: true,
    },

    // Guardian Mobile information
    guardianMobile: {
      type: String,
      required: true,
      trim: true,
    },
    // guardianMobileVerified: {
    //   type: Boolean,
    //   default: false,
    // },
    yearlyFamilyIncome: {
      type: Number,
      min: 0,
    },

    // Addresses
    presentAddress: {
      type: applicationAddressSchema,
      required: true,
    },
    permanentAddress: {
      type: applicationAddressSchema,
      required: true,
    },
    isPermanentAddressSame: {
      type: Boolean,
      required: true,
      default: false,
    },

    // Previous academic information
    previousInstitution: {
      type: String,
      required: true,
      trim: true,
    },
    previousClass: {
      type: String,
      required: true,
      trim: true,
    },
    previousRoll: {
      type: String,
      trim: true,
    },
    previousRegistrationNumber: {
      type: String,
      trim: true,
    },
    previousGPA: {
      type: Number,
      min: 0,
      max: 5,
    },

    // Uploaded documents
    documents: {
      type: [applicationDocumentSchema],
      default: [],
    },

    // Application processing
    status: {
      type: String,
      enum: STUDENT_APPLICATION_STATUSES,
      default: "SUBMITTED",
      required: true,
    },
    adminRemarks: {
      type: String,
      trim: true,
    },
    correctionMessage: {
      type: String,
      trim: true,
    },

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    reviewedAt: {
      type: Date,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
    reviewHistory: {
      type: [applicationReviewHistorySchema],
      default: [],
    },

    resubmissionCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    lastResubmittedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

// Useful for admission programme application management.
studentApplicationSchema.index({
  admissionProgramme: 1,
  status: 1,
  createdAt: -1,
});

// Useful for guardian application tracking.
studentApplicationSchema.index({
  guardianMobile: 1,
  applicationNumber: 1,
});

export const StudentApplication = model<IStudentApplication>(
  "StudentApplication",
  studentApplicationSchema,
);
