import { model, Schema } from "mongoose";
import { ACADEMIC_PROGRAMME_LEVELS } from "./academic.constants.js";
import { IAcademicProgramme } from "./academicProgramme.interface.js";

const academicProgrammeSchema = new Schema<IAcademicProgramme>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    level: {
      type: String,
      enum: ACADEMIC_PROGRAMME_LEVELS,
      required: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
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
    revokedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  },
);

academicProgrammeSchema.index(
  { code: 1 },
  {
    unique: true,
    partialFilterExpression: { isDeleted: false },
  },
);

export const AcademicProgramme = model<IAcademicProgramme>(
  "AcademicProgramme",
  academicProgrammeSchema,
);
