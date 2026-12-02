import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../errors/AppError.js";
import { GalleryService } from "./gallery.service.js";
import { uploadMedia } from "../media/media.service.js";
import { MEDIA_MODULES } from "../media/media.config.js";
const StatusCodes = {
  OK: 200,
  CREATED: 201,
} as const;

// Create Gallery
const createGalleryController = catchAsync(
  async (req: Request, res: Response) => {
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      throw new AppError(400, "At least one image is required");
    }

    const uploadedImages = [];

    try {
      for (const file of files) {
        const uploaded = await uploadMedia(file, {
          ...MEDIA_MODULES.gallery,
          allowedMimeTypes: Object.keys(MEDIA_MODULES.gallery.allowedMimeTypes),
        });

        uploadedImages.push({
          name: file.originalname,
          url: uploaded.url,
          publicId: uploaded.publicId,
          resourceType: uploaded.resourceType,
          format: uploaded.format,
          size: uploaded.bytes,
        });
      }

      const gallery = await GalleryService.createGalleryService(
        {
          ...req.body,
          images: uploadedImages,
        },
        req.user?._id.toString(),
      );

      sendResponse(res, {
        statusCode: StatusCodes.CREATED,
        success: true,
        message: "Gallery created successfully",
        data: gallery,
      });
    } catch (error) {
      // Clean up newly uploaded files if database creation fails.
      await Promise.all(
        uploadedImages.map((image) =>
          import("../media/media.service.js").then(({ deleteMedia }) =>
            deleteMedia(image.publicId, image.resourceType),
          ),
        ),
      );

      throw error;
    }
  },
);

// Get all Gallery records
const getAllGalleryController = catchAsync(
  async (_req: Request, res: Response) => {
    const galleries = await GalleryService.getAllGalleryService();

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Gallery retrieved successfully",
      data: galleries,
    });
  },
);

// Get Gallery by ID
const getGalleryByIdController = catchAsync(
  async (req: Request, res: Response) => {
    const gallery = await GalleryService.getGalleryByIdService(
      req.params.id as string,
    );

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Gallery retrieved successfully",
      data: gallery,
    });
  },
);

// Public Gallery
// const getPublicGalleryController = catchAsync(
//   async (req: Request, res: Response) => {
//     const group = req.query.group as string | undefined;

//     const galleries = await GalleryService.getPublicGalleryService(group);

//     sendResponse(res, {
//       statusCode: StatusCodes.OK,
//       success: true,
//       message: "Public gallery retrieved successfully",
//       data: galleries,
//     });
//   },
// );

// Public Gallery
const getPublicGalleryController = catchAsync(
  async (req: Request, res: Response) => {
    const group = req.query.group as string | undefined;

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 12);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      throw new AppError(400, "Invalid pagination parameters");
    }

    const result = await GalleryService.getPublicGalleryService(
      group,
      page,
      limit,
    );

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Public gallery retrieved successfully",
      data: result,
    });
  },
);

// Update Gallery
const updateGalleryController = catchAsync(
  async (req: Request, res: Response) => {
    const files = (req.files as Express.Multer.File[]) || [];

    const uploadedImages = [];

    try {
      for (const file of files) {
        const uploaded = await uploadMedia(file, {
          ...MEDIA_MODULES.gallery,
          allowedMimeTypes: Object.keys(MEDIA_MODULES.gallery.allowedMimeTypes),
        });

        uploadedImages.push({
          name: file.originalname,
          url: uploaded.url,
          publicId: uploaded.publicId,
          resourceType: uploaded.resourceType,
          format: uploaded.format,
          size: uploaded.bytes,
        });
      }

      const existingImages = req.body.images ? JSON.parse(req.body.images) : [];

      const gallery = await GalleryService.updateGalleryService(
        req.params.id as string,
        {
          ...req.body,
          images: [...existingImages, ...uploadedImages],
        },
        req.user?._id.toString(),
      );

      sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Gallery updated successfully",
        data: gallery,
      });
    } catch (error) {
      await Promise.all(
        uploadedImages.map((image) =>
          import("../media/media.service.js").then(({ deleteMedia }) =>
            deleteMedia(image.publicId, image.resourceType),
          ),
        ),
      );

      throw error;
    }
  },
);

// Publish / Unpublish
const updateGalleryStatusController = catchAsync(
  async (req: Request, res: Response) => {
    const gallery = await GalleryService.updateGalleryStatusService(
      req.params.id as string,
      req.body.isPublished,
      req.user?._id.toString(),
    );

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Gallery status updated successfully",
      data: gallery,
    });
  },
);

// Soft Delete
const softDeleteGalleryController = catchAsync(
  async (req: Request, res: Response) => {
    const gallery = await GalleryService.softDeleteGalleryService(
      req.params.id as string,
      req.user?._id.toString(),
    );

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Gallery deleted successfully",
      data: gallery,
    });
  },
);

// Restore
const restoreGalleryController = catchAsync(
  async (req: Request, res: Response) => {
    const gallery = await GalleryService.restoreGalleryService(
      req.params.id as string,
      req.user?._id.toString(),
    );

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Gallery restored successfully",
      data: gallery,
    });
  },
);

// Permanent Delete
const permanentlyDeleteGalleryController = catchAsync(
  async (req: Request, res: Response) => {
    const gallery = await GalleryService.permanentlyDeleteGalleryService(
      req.params.id as string,
    );

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Gallery permanently deleted successfully",
      data: gallery,
    });
  },
);

export const GalleryController = {
  createGalleryController,
  getAllGalleryController,
  getGalleryByIdController,
  getPublicGalleryController,
  updateGalleryController,
  updateGalleryStatusController,
  softDeleteGalleryController,
  restoreGalleryController,
  permanentlyDeleteGalleryController,
};
