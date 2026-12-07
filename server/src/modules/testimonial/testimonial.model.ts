import { Schema, model } from "mongoose";
import { ITestimonial, TestimonialModel } from "./testimonial.interface.js";

import {
  TESTIMONIAL_STATUS,
  TESTIMONIAL_REVIEW_ACTION,
  TESTIMONIAL_SUBJECT_TYPE,
} from "./testimonial.constant.js";

// Student photo snapshot
const studentPhotoSnapshotSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

// Student information snapshot
const studentSnapshotSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    photo: {
      type: studentPhotoSnapshotSchema,
      default: null,
    },
    dateOfBirth: { type: Date, default: null },
    gender: { type: String, trim: true, default: "" },
    studentEmail: { type: String, trim: true, default: "" },
    birthRegistrationNumber: { type: String, trim: true, default: "" },
    fatherName: {
      type: String,
      trim: true,
      default: "",
    },
    fatherOccupation: { type: String, trim: true, default: "" },
    motherName: {
      type: String,
      trim: true,
      default: "",
    },
    motherOccupation: { type: String, trim: true, default: "" },
    studentId: {
      type: String,
      trim: true,
      default: "",
    },
    roll: {
      type: String,
      trim: true,
      default: "",
    },
    registrationNumber: {
      type: String,
      trim: true,
      default: "",
    },
    className: {
      type: String,
      trim: true,
      default: "",
    },
    group: {
      type: String,
      trim: true,
      default: "",
    },
    section: { type: String, trim: true, default: "" },
    department: {
      type: String,
      trim: true,
      default: "",
    },
    academicSession: {
      type: String,
      trim: true,
      required: true,
    },
    examination: {
      type: String,
      trim: true,
      default: "",
    },
    result: {
      type: String,
      trim: true,
      default: "",
    },
    boardRollNumber: { type: String, trim: true, default: "" },
    registrationYear: { type: Number, default: null },
    educationBoard: { type: String, trim: true, default: "" },
    presentAddress: { type: String, trim: true, default: "" },
    permanentAddress: { type: String, trim: true, default: "" },
    admissionDate: {
      type: Date,
      default: null,
    },
    leavingDate: {
      type: Date,
      default: null,
    },
  },
  { _id: false },
);

// Subjects studied
const subjectSchema = new Schema(
  {
    subjectCode: {
      type: String,
      required: true,
      trim: true,
    },
    subjectName: {
      type: String,
      required: true,
      trim: true,
    },
    subjectType: {
      type: String,
      enum: Object.values(TESTIMONIAL_SUBJECT_TYPE),
      required: true,
    },
  },
  { _id: false },
);

// Principal's review record
const approvalSchema = new Schema(
  {
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false },
);

// Official PDF metadata
const issuedDocumentSchema = new Schema(
  {
    url: {
      type: String,
      default: null,
    },
    publicId: {
      type: String,
      default: null,
    },
    resourceType: {
      type: String,
      enum: ["raw"],
      default: "raw",
    },
    format: {
      type: String,
      default: "pdf",
    },
    size: {
      type: Number,
      default: null,
    },
    issuedAt: {
      type: Date,
      default: null,
    },
    issuedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { _id: false },
);

// Review history
const reviewHistorySchema = new Schema(
  {
    action: {
      type: String,
      enum: Object.values(TESTIMONIAL_REVIEW_ACTION),
      required: true,
    },
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
    performedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const testimonialSchema = new Schema<ITestimonial, TestimonialModel>(
  {
    // Optional link to the Student module
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      default: null,
    },

    studentSnapshot: {
      type: studentSnapshotSchema,
      required: true,
    },

    subjects: {
      type: [subjectSchema],
      default: [],
    },

    purpose: {
      type: String,
      required: true,
      trim: true,
    },

    testimonialContent: {
      type: String,
      required: true,
    },

    // Workflow
    status: {
      type: String,
      enum: Object.values(TESTIMONIAL_STATUS),
      default: TESTIMONIAL_STATUS.DRAFT,
      required: true,
    },

    approval: {
      type: approvalSchema,
      default: () => ({}),
    },

    reviewHistory: {
      type: [reviewHistorySchema],
      default: [],
    },

    // Publication
    isPublished: {
      type: Boolean,
      default: false,
    },

    publishedAt: {
      type: Date,
      default: null,
    },

    publishedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Official issuance
    serialNumber: {
      type: String,
      trim: true,
      default: null,
    },

    issuedDocument: {
      type: issuedDocumentSchema,
      default: () => ({}),
    },

    // Security: store only the hash, never the plain code
    securityCodeHash: {
      type: String,
      select: false,
      default: null,
    },

    // Cancellation
    cancelledAt: {
      type: Date,
      default: null,
    },

    cancelledBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    cancellationReason: {
      type: String,
      trim: true,
      default: "",
    },

    // Revocation
    revokedAt: {
      type: Date,
      default: null,
    },

    revokedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    revocationReason: {
      type: String,
      trim: true,
      default: "",
    },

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
  {
    timestamps: true,
  },
);

// Indexes
testimonialSchema.index({ status: 1, isDeleted: 1 });
testimonialSchema.index({ "studentSnapshot.studentId": 1 });
testimonialSchema.index({ "studentSnapshot.academicSession": 1 });

testimonialSchema.index(
  { serialNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      serialNumber: { $type: "string" },
    },
  },
);

export const Testimonial = model<ITestimonial, TestimonialModel>(
  "Testimonial",
  testimonialSchema,
);
