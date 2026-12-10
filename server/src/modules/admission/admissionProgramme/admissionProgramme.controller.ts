import { Request, Response } from "express";
import AppError from "../../../errors/AppError.js";
import catchAsync from "../../../utils/catchAsync.js";
import sendResponse from "../../../utils/sendResponse.js";
import { AdmissionProgrammeServices } from "./admissionProgramme.service.js";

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
  async (req: Request, res: Response) => {
    const result = await AdmissionProgrammeServices.getAllAdmissionProgrammes();

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Admission programmes retrieved successfully",
      data: result,
    });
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
  getSingleAdmissionProgramme,
  updateAdmissionProgramme,
  updateAdmissionProgrammeStatus,
  deleteAdmissionProgramme,
};
