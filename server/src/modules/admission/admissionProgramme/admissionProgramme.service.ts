import mongoose from "mongoose";
import AppError from "../../../errors/AppError.js";
import { AcademicProgramme } from "../academicProgramme/academicProgramme.model.js";
import { IAdmissionProgramme } from "./admissionProgramme.interface.js";
import { AdmissionProgramme } from "./admissionProgramme.model.js";

const validateAdmissionProgrammeId = (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid admission programme ID");
  }
};

const validateDates = (startDate: Date, endDate: Date) => {
  if (new Date(startDate) > new Date(endDate)) {
    throw new AppError(
      400,
      "Application start date cannot be after the end date",
    );
  }
};

export const AdmissionProgrammeServices = {
  // Create admission programme
  createAdmissionProgramme: async (
    payload: Partial<IAdmissionProgramme>,
    userId: string,
  ) => {
    const academicProgrammeId = payload.academicProgramme;
    const academicSession = payload.academicSession;

    if (!academicProgrammeId || !academicSession) {
      throw new AppError(400, "Academic programme and session are required");
    }

    validateDates(payload.applicationStartDate!, payload.applicationEndDate!);

    const academicProgramme = await AcademicProgramme.findOne({
      _id: academicProgrammeId,
      isActive: true,
      isDeleted: false,
    });

    if (!academicProgramme) {
      throw new AppError(404, "Active academic programme not found");
    }

    const existingAdmission = await AdmissionProgramme.findOne({
      academicProgramme: academicProgrammeId,
      academicSession,
      isDeleted: false,
    });

    if (existingAdmission) {
      throw new AppError(
        409,
        "Admission configuration already exists for this programme and session",
      );
    }

    return AdmissionProgramme.create({
      ...payload,
      createdBy: new mongoose.Types.ObjectId(userId),
    });
  },

  // Get all admission programmes
  getAllAdmissionProgrammes: async () => {
    return AdmissionProgramme.find({
      isDeleted: false,
    })
      .populate("academicProgramme")
      .sort({ createdAt: -1 });
  },

  // Get public admission programme
  getPublicAdmissionProgramme: async () => {
    const result = await AdmissionProgramme.find({
      isAdmissionOpen: true,
      isDeleted: false,
    }).populate("academicProgramme");
    if (!result) {
      throw new AppError(404, "Public admission programme not found");
    }

    return result;
  },

  // Get single admission programme
  getSingleAdmissionProgramme: async (id: string) => {
    validateAdmissionProgrammeId(id);

    const result = await AdmissionProgramme.findOne({
      _id: id,
      isDeleted: false,
    }).populate("academicProgramme");

    if (!result) {
      throw new AppError(404, "Admission programme not found");
    }

    return result;
  },

  // Update admission programme
  updateAdmissionProgramme: async (
    id: string,
    payload: Partial<IAdmissionProgramme>,
    userId: string,
  ) => {
    validateAdmissionProgrammeId(id);

    const existing = await AdmissionProgramme.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!existing) {
      throw new AppError(404, "Admission programme not found");
    }

    const academicProgrammeId =
      payload.academicProgramme ?? existing.academicProgramme;

    const academicSession = payload.academicSession ?? existing.academicSession;

    const startDate =
      payload.applicationStartDate ?? existing.applicationStartDate;

    const endDate = payload.applicationEndDate ?? existing.applicationEndDate;

    validateDates(startDate, endDate);

    const academicProgramme = await AcademicProgramme.findOne({
      _id: academicProgrammeId,
      isActive: true,
      isDeleted: false,
    });

    if (!academicProgramme) {
      throw new AppError(404, "Active academic programme not found");
    }

    const duplicate = await AdmissionProgramme.findOne({
      _id: { $ne: id },
      academicProgramme: academicProgrammeId,
      academicSession,
      isDeleted: false,
    });

    if (duplicate) {
      throw new AppError(
        409,
        "Admission configuration already exists for this programme and session",
      );
    }

    const result = await AdmissionProgramme.findByIdAndUpdate(
      id,
      {
        ...payload,
        updatedBy: new mongoose.Types.ObjectId(userId),
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("academicProgramme");

    return result;
  },

  // Open / close admission
  updateAdmissionProgrammeStatus: async (
    id: string,
    isAdmissionOpen: boolean,
    userId: string,
  ) => {
    validateAdmissionProgrammeId(id);

    const result = await AdmissionProgramme.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false,
      },
      {
        isAdmissionOpen,
        updatedBy: new mongoose.Types.ObjectId(userId),
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("academicProgramme");

    if (!result) {
      throw new AppError(404, "Admission programme not found");
    }

    return result;
  },

  // Soft delete admission programme
  deleteAdmissionProgramme: async (id: string, userId: string) => {
    validateAdmissionProgrammeId(id);

    const result = await AdmissionProgramme.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false,
      },
      {
        isDeleted: true,
        isAdmissionOpen: false,
        updatedBy: new mongoose.Types.ObjectId(userId),
      },
      {
        new: true,
      },
    );

    if (!result) {
      throw new AppError(404, "Admission programme not found");
    }

    return result;
  },
};
