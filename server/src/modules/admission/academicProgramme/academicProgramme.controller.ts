import { Request, Response } from "express";
import AppError from "../../../errors/AppError.js";
import catchAsync from "../../../utils/catchAsync.js";
import sendResponse from "../../../utils/sendResponse.js";
import { AcademicProgrammeServices } from "./academicProgramme.service.js";

const createAcademicProgramme = catchAsync(
  async (req: Request, res: Response) => {
    const result = await AcademicProgrammeServices.createAcademicProgramme(
      req.body,
      req.user?._id?.toString() as string,
    );

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Academic programme created successfully",
      data: result,
    });
  },
);

const getAllAcademicProgrammes = catchAsync(
  async (_req: Request, res: Response) => {
    const result = await AcademicProgrammeServices.getAllAcademicProgrammes();

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Academic programmes retrieved successfully",
      data: result,
    });
  },
);

const getSingleAcademicProgramme = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string" || !id) {
      throw new AppError(400, "Academic programme ID is required");
    }
    const result =
      await AcademicProgrammeServices.getSingleAcademicProgramme(id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Academic programme retrieved successfully",
      data: result,
    });
  },
);

const updateAcademicProgramme = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string" || !id) {
      throw new AppError(400, "Academic programme ID is required");
    }

    const result = await AcademicProgrammeServices.updateAcademicProgramme(
      id,
      req.body,
      req.user?._id?.toString() as string,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Academic programme updated successfully",
      data: result,
    });
  },
);

const updateAcademicProgrammeStatus = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string" || !id) {
      throw new AppError(400, "Academic programme ID is required");
    }

    const result =
      await AcademicProgrammeServices.updateAcademicProgrammeStatus(
        id,
        req.body.isActive,
        req.user?._id?.toString() as string,
      );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Academic programme status updated successfully",
      data: result,
    });
  },
);

const deleteAcademicProgramme = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string" || !id) {
      throw new AppError(400, "Academic programme ID is required");
    }

    const result = await AcademicProgrammeServices.deleteAcademicProgramme(
      id,
      req.user?._id?.toString() as string,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Academic programme deleted successfully",
      data: result,
    });
  },
);

const revokeAcademicProgramme = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string" || !id) {
      throw new AppError(400, "Academic programme ID is required");
    }

    const result =
      await AcademicProgrammeServices.revokeDeletedAcademicProgramme(
        id,
        req.user?._id?.toString() as string,
      );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Academic programme revoked successfully",
      data: result,
    });
  },
);

export const AcademicProgrammeControllers = {
  createAcademicProgramme,
  getAllAcademicProgrammes,
  getSingleAcademicProgramme,
  updateAcademicProgramme,
  updateAcademicProgrammeStatus,
  deleteAcademicProgramme,
  revokeAcademicProgramme,
};
