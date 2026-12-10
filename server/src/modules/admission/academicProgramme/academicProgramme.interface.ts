import { Types } from "mongoose";
import { AcademicProgrammeLevel } from "./academic.constants.js";

export interface IAcademicProgramme {
  name: string;
  code: string;
  level: AcademicProgrammeLevel;
  description?: string;

  isActive: boolean;
  isDeleted: boolean;

  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  revokedBy?: Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}
