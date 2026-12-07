import { Request, Response } from "express";
import AppError from "../../errors/AppError.js";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { TestimonialServices } from "./testimonial.service.js";

const createTestimonial = catchAsync(async (req: Request, res: Response) => {
  const result = await TestimonialServices.createTestimonialService(
    req.body,
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Testimonial created successfully.",
    data: result,
  });
});

const getAllTestimonials = catchAsync(async (req: Request, res: Response) => {
  const { page, limit, search, status, isPublished } = req.query;

  const result = await TestimonialServices.getAllTestimonialsService({
    page: Number(page) || 1,
    limit: Number(limit) || 10,
    ...(typeof search === "string" ? { search } : {}),
    ...(typeof status === "string" ? { status } : {}),
    ...(isPublished === "true"
      ? { isPublished: true }
      : isPublished === "false"
        ? { isPublished: false }
        : {}),
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonials retrieved successfully.",
    data: result,
  });
});

const getTestimonialById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id !== "string") {
    throw new AppError(400, "Invalid testimonial ID");
  }

  const result = await TestimonialServices.getSingleTestimonialService(id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonial retrieved successfully.",
    data: result,
  });
});

const updateTestimonial = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id !== "string") {
    throw new AppError(400, "Invalid testimonial ID");
  }

  const result = await TestimonialServices.updateTestimonialService(
    id,
    req.body,
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonial updated successfully.",
    data: result,
  });
});

const submitTestimonial = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id !== "string") {
    throw new AppError(400, "Invalid testimonial ID");
  }

  const result = await TestimonialServices.submitTestimonialService(
    id,
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonial submitted for Principal's review.",
    data: result,
  });
});

const approveTestimonial = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { remarks } = req.body;
  const userRole = req.user?.roles?.[0]?.key?.toString() ?? "";

  if (typeof id !== "string") {
    throw new AppError(400, "Invalid testimonial ID");
  }

  const result = await TestimonialServices.approveTestimonialService(
    id,
    { remarks },
    req.user?._id?.toString() as string,
    userRole,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonial approved successfully.",
    data: result,
  });
});

const returnTestimonial = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { remarks } = req.body;

  if (typeof id !== "string") {
    throw new AppError(400, "Invalid testimonial ID");
  }

  if (typeof remarks !== "string" || !remarks.trim()) {
    throw new AppError(400, "Correction remarks are required");
  }

  const result = await TestimonialServices.returnTestimonialService(
    id,
    { remarks },
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonial returned for correction.",
    data: result,
  });
});

const rejectTestimonial = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { remarks } = req.body;

  if (typeof id !== "string") {
    throw new AppError(400, "Invalid testimonial ID");
  }

  if (typeof remarks !== "string" || !remarks.trim()) {
    throw new AppError(400, "Rejection remarks are required");
  }

  const result = await TestimonialServices.rejectTestimonialService(
    id,
    { remarks },
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonial rejected.",
    data: result,
  });
});

// --------------------------------------------------
// Publication
// --------------------------------------------------

const publishTestimonial = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id !== "string") {
    throw new AppError(400, "Invalid testimonial ID");
  }

  const result = await TestimonialServices.publishTestimonialService(
    id,
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonial published successfully.",
    data: result,
  });
});

const unpublishTestimonial = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id !== "string") {
    throw new AppError(400, "Invalid testimonial ID");
  }

  const result = await TestimonialServices.unpublishTestimonialService(
    id,
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonial unpublished successfully.",
    data: result,
  });
});

// --------------------------------------------------
// Cancellation
// --------------------------------------------------

const cancelTestimonial = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body;

  if (typeof id !== "string") {
    throw new AppError(400, "Invalid testimonial ID");
  }

  if (typeof reason !== "string" || !reason.trim()) {
    throw new AppError(400, "Cancellation reason is required");
  }

  const result = await TestimonialServices.cancelTestimonialService(
    id,
    reason,
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonial cancelled successfully.",
    data: result,
  });
});

// --------------------------------------------------
// Revocation
// --------------------------------------------------

const revokeTestimonial = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body;

  if (typeof id !== "string") {
    throw new AppError(400, "Invalid testimonial ID");
  }

  if (typeof reason !== "string" || !reason.trim()) {
    throw new AppError(400, "Revocation reason is required");
  }

  const result = await TestimonialServices.revokeTestimonialService(
    id,
    reason,
    req.user?._id?.toString() as string,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonial revoked successfully.",
    data: result,
  });
});

// --------------------------------------------------
// Soft delete testimonial
// --------------------------------------------------

const deleteTestimonial = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user?._id;

  if (typeof id !== "string") {
    throw new AppError(400, "Invalid testimonial ID");
  }

  if (!userId) {
    throw new AppError(401, "Unauthorized user");
  }

  const result = await TestimonialServices.deleteTestimonialService(
    id,
    userId.toString(),
  );
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Testimonial soft deleted successfully!",
    data: result,
  });
});

// --------------------------------------------------
// Generate PDF testimonial
// --------------------------------------------------

const generateTestimonialPDF = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string") {
      throw new AppError(400, "Invalid testimonial ID");
    }

    const result = await TestimonialServices.issueTestimonialPdfService(
      id,
      req.user?._id?.toString() as string,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: result.alreadyIssued
        ? "Previously issued testimonial PDF retrieved."
        : "Testimonial PDF issued successfully.",
      data: result,
    });
  },
);
// const generateTestimonialPDF = catchAsync(
//   async (req: Request, res: Response) => {
//     const { id } = req.params;

//     if (typeof id !== "string") {
//       throw new AppError(400, "Invalid testimonial ID");
//     }

//     const pdfBuffer = await TestimonialServices.issueTestimonialPdfService(
//       id,
//       req.user?._id?.toString() as string,
//     );

//     res.redirect(pdfBuffer.url);
//   },
// );

export const TestimonialController = {
  createTestimonial,
  getAllTestimonials,
  getTestimonialById,
  updateTestimonial,
  submitTestimonial,
  approveTestimonial,
  returnTestimonial,
  rejectTestimonial,
  publishTestimonial,
  unpublishTestimonial,
  cancelTestimonial,
  revokeTestimonial,
  deleteTestimonial,
  generateTestimonialPDF,
};
