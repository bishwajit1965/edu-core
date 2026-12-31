import { Request, Response } from "express";
import AppError from "../../errors/AppError.js";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { ClassRoutineServices } from "./class.routine.service.js";

const createClassRoutine = catchAsync(async (req: Request, res: Response) => {
  const result = await ClassRoutineServices.createClassRoutine(
    req.body,
    req.file,
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Class routine created successfully",
    data: result,
  });
});

const getAllClassRoutines = catchAsync(async (_req: Request, res: Response) => {
  const result = await ClassRoutineServices.getAllClassRoutines();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Class routines retrieved successfully",
    data: result,
  });
});

const getPublishedClassRoutines = catchAsync(
  async (req: Request, res: Response) => {
    const { academicProgramme, academicSession } = req.query;

    if (
      typeof academicProgramme !== "string" ||
      typeof academicSession !== "string"
    ) {
      throw new AppError(400, "Academic programme and session are required");
    }

    const result = await ClassRoutineServices.getPublishedClassRoutines(
      academicProgramme,
      academicSession,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Published class routines retrieved successfully",
      data: result,
    });
  },
);

const getSingleClassRoutine = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (!id || Array.isArray(id)) {
      throw new AppError(400, "Class routine ID is required");
    }

    const result = await ClassRoutineServices.getSingleClassRoutine(id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Class routine retrieved successfully",
      data: result,
    });
  },
);

const updateClassRoutine = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw new AppError(400, "Class routine ID is required");
  }

  const result = await ClassRoutineServices.updateClassRoutine(
    id,
    req.body,
    req.file,
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Class routine updated successfully",
    data: result,
  });
});

const updateClassRoutineStatus = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (!id || Array.isArray(id)) {
      throw new AppError(400, "Class routine ID is required");
    }

    const result = await ClassRoutineServices.updateClassRoutineStatus(
      id,
      req.body.status,
      req.user?._id?.toString() as string,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Class routine status updated successfully",
      data: result,
    });
  },
);

const withdrawClassRoutine = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw new AppError(400, "Class routine ID is required");
  }

  const result = await ClassRoutineServices.withdrawClassRoutine(
    id,
    req.body.withdrawalReason,
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Class routine withdrawn successfully",
    data: result,
  });
});

const deleteClassRoutine = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw new AppError(400, "Class routine ID is required");
  }

  const result = await ClassRoutineServices.deleteClassRoutine(
    id,
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Class routine deleted successfully",
    data: result,
  });
});

export const ClassRoutineControllers = {
  createClassRoutine,
  getAllClassRoutines,
  getPublishedClassRoutines,
  getSingleClassRoutine,
  updateClassRoutine,
  updateClassRoutineStatus,
  withdrawClassRoutine,
  deleteClassRoutine,
};
