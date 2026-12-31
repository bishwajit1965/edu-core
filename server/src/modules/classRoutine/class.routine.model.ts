import { model, Schema } from "mongoose";
import { IClassRoutine } from "./class.routine.interface.js";
import { CLASS_ROUTINE_STATUS } from "./class.routine.constants.js";

const classRoutineSchema = new Schema<IClassRoutine>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    academicSession: {
      type: String,
      required: true,
    },
    academicProgramme: {
      type: Schema.Types.ObjectId,
      ref: "AcademicProgramme",
      required: true,
    },
    routineFile: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
      resourceType: {
        type: String,
        enum: ["image", "raw"],
        required: true,
      },
      format: { type: String },
      bytes: { type: Number },
    },
    effectiveDate: {
      type: Date,
      required: true,
    },
    expiryDate: {
      type: Date,
    },
    comment: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: CLASS_ROUTINE_STATUS,
      default: "DRAFT",
      required: true,
    },
    withdrawnAt: {
      type: Date,
    },
    withdrawalReason: {
      type: String,
      trim: true,
    },
    withdrawnBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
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

classRoutineSchema.index({
  academicProgramme: 1,
  academicSession: 1,
  status: 1,
  isDeleted: 1,
});

export const ClassRoutine = model<IClassRoutine>(
  "ClassRoutine",
  classRoutineSchema,
);
