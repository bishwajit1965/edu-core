import { Types } from "mongoose";
import { TClassRoutineStatus } from "./class.routine.constants.js";
import { MediaReference } from "../media/media.interface.js";

export interface IClassRoutine {
  title: string;
  academicSession: string;
  academicProgramme: Types.ObjectId;
  routineFile: MediaReference;
  effectiveDate: Date;
  expiryDate?: Date;

  comment?: string;

  status: TClassRoutineStatus;

  withdrawnAt?: Date;
  withdrawalReason?: string;
  withdrawnBy?: Types.ObjectId;

  isDeleted: boolean;

  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}
