import { Request, Response } from "express";
import AppError from "../../../errors/AppError.js";
import catchAsync from "../../../utils/catchAsync.js";
import sendResponse from "../../../utils/sendResponse.js";
import { AdmissionProgrammeServices } from "./admissionProgramme.service.js";
import { AdmissionProgramme } from "./admissionProgramme.model.js";

const createAdmissionProgramme = catchAsync(
  async (req: Request, res: Response) => {
    const result = await AdmissionProgrammeServices.createAdmissionProgramme(
      req.body,
      req.user?._id?.toString() as string,
    );

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Admission programme created successfully",
      data: result,
    });
  },
);

const getAllAdmissionProgrammes = catchAsync(
  async (_req: Request, res: Response) => {
    const result = await AdmissionProgrammeServices.getAllAdmissionProgrammes();

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Admission programmes retrieved successfully",
      data: result,
    });
  },
);

const getAllPublicAdmissionProgrammes = catchAsync(
  async (_req: Request, res: Response) => {
    {
      const response =
        await AdmissionProgrammeServices.getPublicAdmissionProgramme();
      sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Public admission programme fetched successfully.",
        data: response,
      });
    }
  },
);

const getSingleAdmissionProgramme = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (!id || Array.isArray(id)) {
      throw new AppError(400, "Admission programme ID is required");
    }

    const result =
      await AdmissionProgrammeServices.getSingleAdmissionProgramme(id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Admission programme retrieved successfully",
      data: result,
    });
  },
);

const updateAdmissionProgramme = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (!id || Array.isArray(id)) {
      throw new AppError(400, "Admission programme ID is required");
    }

    const result = await AdmissionProgrammeServices.updateAdmissionProgramme(
      id,
      req.body,
      req.user?._id?.toString() as string,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Admission programme updated successfully",
      data: result,
    });
  },
);

const updateAdmissionProgrammeStatus = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (!id || Array.isArray(id)) {
      throw new AppError(400, "Admission programme ID is required");
    }

    const result =
      await AdmissionProgrammeServices.updateAdmissionProgrammeStatus(
        id,
        req.body.isAdmissionOpen,
        req.user?._id?.toString() as string,
      );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Admission programme status updated successfully",
      data: result,
    });
  },
);

const deleteAdmissionProgramme = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (!id || Array.isArray(id)) {
      throw new AppError(400, "Admission programme ID is required");
    }

    const result = await AdmissionProgrammeServices.deleteAdmissionProgramme(
      id,
      req.user?._id?.toString() as string,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Admission programme deleted successfully",
      data: result,
    });
  },
);

export const AdmissionProgrammeControllers = {
  createAdmissionProgramme,
  getAllAdmissionProgrammes,
  getAllPublicAdmissionProgrammes,
  getSingleAdmissionProgramme,
  updateAdmissionProgramme,
  updateAdmissionProgrammeStatus,
  deleteAdmissionProgramme,
};
