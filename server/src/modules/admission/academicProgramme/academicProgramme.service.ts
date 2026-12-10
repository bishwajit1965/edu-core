import mongoose from "mongoose";
import AppError from "../../../errors/AppError.js";
import { IAcademicProgramme } from "./academicProgramme.interface.js";
import { AcademicProgramme } from "./academicProgramme.model.js";

const validateProgrammeId = (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid academic programme ID");
  }
};

export const AcademicProgrammeServices = {
  // Create academic programme
  createAcademicProgramme: async (
    payload: Partial<IAcademicProgramme>,
    userId: string,
  ) => {
    if (payload.code !== undefined) {
      const existingProgramme = await AcademicProgramme.findOne({
        code: payload.code.toUpperCase(),
        isDeleted: false,
      });

      if (existingProgramme) {
        throw new AppError(409, "Academic programme code already exists");
      }
    }

    const result = await AcademicProgramme.create({
      ...payload,
      ...(payload.code !== undefined && { code: payload.code.toUpperCase() }),
      createdBy: new mongoose.Types.ObjectId(userId),
    });

    return result;
  },

  // Get all academic programmes (Admin)
  getAllAcademicProgrammes: async () => {
    return AcademicProgramme.find({ isDeleted: false }).sort({
      createdAt: -1,
    });
  },

  // Get single academic programme
  getSingleAcademicProgramme: async (id: string) => {
    validateProgrammeId(id);

    const result = await AcademicProgramme.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!result) {
      throw new AppError(404, "Academic programme not found");
    }

    return result;
  },

  // Update academic programme
  updateAcademicProgramme: async (
    id: string,
    payload: Partial<IAcademicProgramme>,
    userId: string,
  ) => {
    validateProgrammeId(id);

    const programme = await AcademicProgramme.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!programme) {
      throw new AppError(404, "Academic programme not found");
    }

    if (payload.code) {
      const existingProgramme = await AcademicProgramme.findOne({
        code: payload.code.toUpperCase(),
        isDeleted: false,
        _id: { $ne: id },
      });

      if (existingProgramme) {
        throw new AppError(409, "Academic programme code already exists");
      }
    }

    const result = await AcademicProgramme.findByIdAndUpdate(
      id,
      {
        ...payload,
        ...(payload.code && { code: payload.code.toUpperCase() }),
        updatedBy: new mongoose.Types.ObjectId(userId),
      },
      {
        new: true,
        runValidators: true,
      },
    );

    return result;
  },

  // Activate / deactivate academic programme
  updateAcademicProgrammeStatus: async (
    id: string,
    isActive: boolean,
    userId: string,
  ) => {
    validateProgrammeId(id);

    const result = await AcademicProgramme.findOneAndUpdate(
      { _id: id, isDeleted: false },
      {
        isActive,
        updatedBy: new mongoose.Types.ObjectId(userId),
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!result) {
      throw new AppError(404, "Academic programme not found");
    }

    return result;
  },

  // Soft delete academic programme
  deleteAcademicProgramme: async (id: string, userId: string) => {
    validateProgrammeId(id);

    const result = await AcademicProgramme.findOneAndUpdate(
      { _id: id, isDeleted: false },
      {
        isDeleted: true,
        isActive: false,
        updatedBy: new mongoose.Types.ObjectId(userId),
      },
      {
        new: true,
      },
    );

    if (!result) {
      throw new AppError(404, "Academic programme not found");
    }

    return result;
  },

  //Revoke Soft delete academic programme
  revokeDeletedAcademicProgramme: async (id: string, userId: string) => {
    validateProgrammeId(id);

    const result = await AcademicProgramme.findOneAndUpdate(
      { _id: id, isDeleted: true },
      {
        isDeleted: false,
        isActive: true,
        revokedBy: new mongoose.Types.ObjectId(userId),
      },
      {
        new: true,
      },
    );

    if (!result) {
      throw new AppError(404, "Academic programme not found");
    }

    return result;
  },
};
