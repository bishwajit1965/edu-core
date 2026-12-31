import mongoose from "mongoose";
import AppError from "../../errors/AppError.js";
import { AcademicProgramme } from "../admission/academicProgramme/academicProgramme.model.js";
import { CLASS_ROUTINE_ALLOWED_MIME_TYPES } from "./class.routine.constants.js";
import type { IClassRoutine } from "./class.routine.interface.js";
import { ClassRoutine } from "./class.routine.model.js";
import type {
  MediaReference,
  UploadedMedia,
} from "../media/media.interface.js";
import {
  getMediaModuleConfig,
  uploadMedia,
  deleteMedia,
  replaceMedia,
} from "../media/index.js";

const validateClassRoutineId = (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid class routine ID");
  }
};

const validateDates = (effectiveDate: Date, expiryDate?: Date) => {
  if (expiryDate && new Date(effectiveDate) > new Date(expiryDate)) {
    throw new AppError(400, "Effective date cannot be after expiry date");
  }
};

const getClassRoutineMediaConfig = () => {
  const config = getMediaModuleConfig("classRoutines");

  if (!config) {
    throw new AppError(500, "Class routine media configuration not found");
  }

  return config;
};

const uploadRoutineFile = async (
  file: Express.Multer.File,
): Promise<UploadedMedia> => {
  const config = getClassRoutineMediaConfig();

  if (
    !CLASS_ROUTINE_ALLOWED_MIME_TYPES.includes(
      file.mimetype as (typeof CLASS_ROUTINE_ALLOWED_MIME_TYPES)[number],
    )
  ) {
    throw new AppError(400, "Only PDF, PNG and JPEG files are allowed");
  }

  const resourceType = config.allowedMimeTypes[file.mimetype];

  if (!resourceType) {
    throw new AppError(400, "Unsupported class routine file type");
  }

  if (file.size > config.maxFileSizeBytes) {
    throw new AppError(400, "Class routine file exceeds the maximum size");
  }

  return uploadMedia(file, {
    folder: config.folder,
    resourceType,
    allowedMimeTypes: [file.mimetype],
    maxFileSizeBytes: config.maxFileSizeBytes,
  });
};

const toMediaReference = (media: UploadedMedia): MediaReference => ({
  url: media.url,
  publicId: media.publicId,
  resourceType: media.resourceType,
  ...(media.format !== undefined && { format: media.format }),
  ...(media.bytes !== undefined && { bytes: media.bytes }),
});

const cleanupUploadedMedia = async (media?: UploadedMedia) => {
  if (!media) return;

  await deleteMedia(media.publicId, media.resourceType);
};

export const ClassRoutineServices = {
  // Create class routine
  createClassRoutine: async (
    payload: Partial<IClassRoutine>,
    file: Express.Multer.File | undefined,
    userId: string,
  ) => {
    if (!file) {
      throw new AppError(400, "Class routine file is required");
    }

    const { academicProgramme, academicSession, effectiveDate, expiryDate } =
      payload;

    if (!academicProgramme || !academicSession || !effectiveDate) {
      throw new AppError(
        400,
        "Academic programme, session and effective date are required",
      );
    }

    validateDates(effectiveDate, expiryDate);

    const programme = await AcademicProgramme.findOne({
      _id: academicProgramme,
      isActive: true,
      isDeleted: false,
    });

    if (!programme) {
      throw new AppError(404, "Active academic programme not found");
    }

    const uploadedMedia = await uploadRoutineFile(file);

    try {
      const result = await ClassRoutine.create({
        ...payload,
        routineFile: toMediaReference(uploadedMedia),
        status: "DRAFT",
        createdBy: new mongoose.Types.ObjectId(userId),
      });

      return result;
    } catch (error) {
      await cleanupUploadedMedia(uploadedMedia);
      throw error;
    }
  },

  // Get all class routines (Admin)
  getAllClassRoutines: async () => {
    return ClassRoutine.find({
      isDeleted: false,
    })
      .populate("academicProgramme")
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .populate("withdrawnBy", "name email")
      .sort({ createdAt: -1 });
  },

  // Get published class routines (Student)
  getPublishedClassRoutines: async (
    academicProgrammeId: string,
    academicSession: string,
  ) => {
    if (!mongoose.Types.ObjectId.isValid(academicProgrammeId)) {
      throw new AppError(400, "Invalid academic programme ID");
    }

    return ClassRoutine.find({
      academicProgramme: academicProgrammeId,
      academicSession,
      status: "PUBLISHED",
      isDeleted: false,
      $or: [
        { expiryDate: { $exists: false } },
        { expiryDate: null },
        { expiryDate: { $gte: new Date() } },
      ],
    }).populate("academicProgramme");
  },

  // Get single class routine
  getSingleClassRoutine: async (id: string) => {
    validateClassRoutineId(id);

    const result = await ClassRoutine.findOne({
      _id: id,
      isDeleted: false,
    }).populate("academicProgramme");

    if (!result) {
      throw new AppError(404, "Class routine not found");
    }

    return result;
  },

  // Update class routine
  updateClassRoutine: async (
    id: string,
    payload: Partial<IClassRoutine>,
    file: Express.Multer.File | undefined,
    userId: string,
  ) => {
    validateClassRoutineId(id);

    const existing = await ClassRoutine.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!existing) {
      throw new AppError(404, "Class routine not found");
    }

    if (existing.status === "WITHDRAWN") {
      throw new AppError(400, "Withdrawn routine cannot be updated");
    }

    const academicProgramme =
      payload.academicProgramme ?? existing.academicProgramme;

    const effectiveDate = payload.effectiveDate ?? existing.effectiveDate;
    const expiryDate = payload.expiryDate ?? existing.expiryDate;

    validateDates(effectiveDate, expiryDate);

    const programme = await AcademicProgramme.findOne({
      _id: academicProgramme,
      isActive: true,
      isDeleted: false,
    });

    if (!programme) {
      throw new AppError(404, "Active academic programme not found");
    }

    let uploadedMedia: UploadedMedia | undefined;

    try {
      if (file) {
        uploadedMedia = await uploadRoutineFile(file);
      }

      const oldMedia = existing.routineFile;

      if (payload.title !== undefined) existing.title = payload.title;
      if (payload.academicSession !== undefined) {
        existing.academicSession = payload.academicSession;
      }
      if (payload.academicProgramme !== undefined) {
        existing.academicProgramme =
          payload.academicProgramme as mongoose.Types.ObjectId;
      }
      if (payload.effectiveDate !== undefined) {
        existing.effectiveDate = payload.effectiveDate;
      }
      if (payload.expiryDate !== undefined) {
        existing.expiryDate = payload.expiryDate;
      }
      if (payload.comment !== undefined) {
        existing.comment = payload.comment;
      }

      if (uploadedMedia) {
        existing.routineFile = toMediaReference(uploadedMedia);
      }

      existing.updatedBy = new mongoose.Types.ObjectId(userId);

      const result = await existing.save();

      if (uploadedMedia) {
        await replaceMedia([oldMedia], [toMediaReference(uploadedMedia)]);
      }

      return result.populate("academicProgramme");
    } catch (error) {
      if (uploadedMedia) {
        await cleanupUploadedMedia(uploadedMedia);
      }

      throw error;
    }
  },

  // Publish / Unpublish class routine
  updateClassRoutineStatus: async (
    id: string,
    status: "DRAFT" | "PUBLISHED",
    userId: string,
  ) => {
    validateClassRoutineId(id);

    const existing = await ClassRoutine.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!existing) {
      throw new AppError(404, "Class routine not found");
    }

    if (existing.status === "WITHDRAWN") {
      throw new AppError(400, "Withdrawn routine cannot be published");
    }

    if (status === "PUBLISHED" && !existing.routineFile?.url) {
      throw new AppError(400, "Routine file is required before publishing");
    }

    const result = await ClassRoutine.findByIdAndUpdate(
      id,
      {
        status,
        updatedBy: new mongoose.Types.ObjectId(userId),
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("academicProgramme");

    return result;
  },

  // Withdraw class routine
  withdrawClassRoutine: async (
    id: string,
    withdrawalReason: string,
    userId: string,
  ) => {
    validateClassRoutineId(id);

    if (!withdrawalReason?.trim()) {
      throw new AppError(400, "Withdrawal reason is required");
    }

    const result = await ClassRoutine.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false,
        status: { $ne: "WITHDRAWN" },
      },
      {
        status: "WITHDRAWN",
        withdrawnAt: new Date(),
        withdrawalReason: withdrawalReason.trim(),
        withdrawnBy: new mongoose.Types.ObjectId(userId),
        updatedBy: new mongoose.Types.ObjectId(userId),
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("academicProgramme");

    if (!result) {
      throw new AppError(404, "Class routine not found or already withdrawn");
    }

    return result;
  },

  // Soft delete class routine
  deleteClassRoutine: async (id: string, userId: string) => {
    validateClassRoutineId(id);

    const result = await ClassRoutine.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false,
      },
      {
        isDeleted: true,
        updatedBy: new mongoose.Types.ObjectId(userId),
      },
      {
        new: true,
      },
    );

    if (!result) {
      throw new AppError(404, "Class routine not found");
    }

    return result;
  },
};
