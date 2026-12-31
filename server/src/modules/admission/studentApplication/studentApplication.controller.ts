import { Request, RequestHandler, Response } from "express";

import catchAsync from "../../../utils/catchAsync.js";
import sendResponse from "../../../utils/sendResponse.js";

import { StudentApplicationServices } from "./studentApplication.service.js";
import AppError from "../../../errors/AppError.js";
import { request } from "node:http";

/**
 * Request email OTP
 */
const requestApplicationOTP: RequestHandler = catchAsync(
  async (req: Request, res: Response) => {
    const result =
      await StudentApplicationServices.requestApplicationOTPService(
        req.body.email,
      );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: result.message,
      data: result,
    });
  },
);

/**
 * Verify email OTP
 */
const verifyApplicationOTP = catchAsync(async (req: Request, res: Response) => {
  const result = await StudentApplicationServices.verifyApplicationOTPService(
    req.body.email,
    req.body.otp,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.message,
    data: result,
  });
});

/**
 * FETCH STUDENT DATA FOR AUTO FILLING FORM WHILE APPLICATION
 */
const findExistingStudentForApplication = catchAsync(
  async (req: Request, res: Response) => {
    const email = typeof req.query.email === "string" ? req.query.email : "";
    const result =
      await StudentApplicationServices.findExistingStudentForApplicationService(
        email,
      );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: result.message,
      data: result,
    });
  },
);

/**
 * Submit student application
 */

const createStudentApplication = catchAsync(
  async (req: Request, res: Response) => {
    console.log("CREATE APPLICATION ROUTE IS HIT");
    const files = req.files as Express.Multer.File[];

    const result =
      await StudentApplicationServices.createStudentApplicationService(
        req.body,
        {
          photograph: files.filter((file) => file.fieldname === "photograph"),
          documents: files.filter((file) => file.fieldname === "documents"),
        },
      );
    console.log("RESULT", result);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Student application submitted successfully",
      data: result,
    });
  },
);

const getAllStudentApplications = catchAsync(
  async (req: Request, res: Response) => {
    const result =
      await StudentApplicationServices.getAllStudentApplicationsService(
        req.query,
      );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Student applications retrieved successfully",
      data: result,
    });
  },
);

const getSingleStudentApplication = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const result =
      await StudentApplicationServices.getSingleStudentApplicationService(
        id as string,
      );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Student application retrieved successfully",
      data: result,
    });
  },
);

const reviewApplication = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const adminId = req.user?._id.toString() ?? "";
  const payload = req.body;
  const result =
    await StudentApplicationServices.reviewStudentApplicationService(
      id as string,
      payload,
      adminId,
    );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Application has been reviewed successfully!",
    data: result,
  });
});

const requestCorrectionOTP = catchAsync(async (req: Request, res: Response) => {
  const { applicationNumber, email } = req.body;

  const result = await StudentApplicationServices.requestCorrectionOTPService(
    applicationNumber,
    email,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Correction OTP sent successfully",
    data: result,
  });
});

const verifyCorrectionOTP = catchAsync(async (req: Request, res: Response) => {
  const { applicationNumber, email, otp } = req.body;

  const result = await StudentApplicationServices.verifyCorrectionOTPService(
    applicationNumber,
    email,
    otp,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Correction email verified successfully",
    data: result,
  });
});

const resubmitStudentApplication = catchAsync(
  async (req: Request, res: Response) => {
    const { applicationNumber } = req.params;

    if (typeof applicationNumber !== "string") {
      throw new AppError(400, "Invalid application number");
    }

    const files = req.files as {
      photograph?: Express.Multer.File[];
      documents?: Express.Multer.File[];
    };

    const result =
      await StudentApplicationServices.resubmitStudentApplicationService(
        applicationNumber,
        req.body,
        files,
      );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Application corrected and resubmitted successfully",
      data: result,
    });
  },
);

const getApplicationStatus = catchAsync(async (req: Request, res: Response) => {
  console.log("Controller req.user:", req.user?.studentId);
  const studentId = req.user?.studentId as string;
  const result =
    await StudentApplicationServices.getStudentApplicationStatusService(
      studentId,
    );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Application status fetched successfully.",
    data: result,
  });
});

export const StudentApplicationControllers = {
  requestApplicationOTP,
  verifyApplicationOTP,
  findExistingStudentForApplication,
  createStudentApplication,
  getAllStudentApplications,
  getSingleStudentApplication,
  reviewApplication,
  requestCorrectionOTP,
  verifyCorrectionOTP,
  resubmitStudentApplication,
  getApplicationStatus,
};
