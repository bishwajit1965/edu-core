import express from "express";
import { StudentApplicationControllers } from "./studentApplication.controller.js";
import {
  correctStudentApplicationRequestSchema,
  createStudentApplicationRequestSchema,
  requestCorrectionOTPRequestSchema,
  verifyCorrectionOTPRequestSchema,
} from "./studentApplication.validation.js";
import validateMultipart from "../../../middlewares/validateMultipart.js";
import authMiddleware from "../../../middlewares/auth.middleware.js";
import authorize from "../../../middlewares/authorize.js";
import { USER_ROLE } from "../../auth/auth.constant.js";
import validateRequest from "../../../middlewares/validateRequest.js";
import studentAuthMiddleware, {
  optionalStudentAuthMiddleware,
} from "../../studentAuth/studentAuth.middleware.js";

const router = express.Router();

const adminOnly = [authMiddleware, authorize(USER_ROLE.ADMIN)];

/**
 * FETCH STUDENT APPLICATION STATUS FOR STUDENT PORTAL
 */
router.get(
  "/application-status",
  studentAuthMiddleware,
  StudentApplicationControllers.getApplicationStatus,
);

/**
 * FETCH STUDENT DATA TO BE FED IN APPLICATION(PUBLIC DATA)
 */

router.get(
  "/student",
  StudentApplicationControllers.findExistingStudentForApplication,
);

/**
 * GET ALL APPLICATIONS FOR ADMIN PANEL
 */
router.get(
  "/",
  ...adminOnly,
  StudentApplicationControllers.getAllStudentApplications,
);

/**
 * REQUEST EMAIL OTP
 */
router.post(
  "/request-otp",
  StudentApplicationControllers.requestApplicationOTP,
);

/**
 * VERIFY EMAIL OTP
 */
router.post("/verify-otp", StudentApplicationControllers.verifyApplicationOTP);

/**
 * SUBMIT STUDENT APPLICATION
 */
router.post(
  "/",
  validateMultipart(createStudentApplicationRequestSchema),
  StudentApplicationControllers.createStudentApplication,
);

/**
 * REVIEW APPLICATION
 */
router.patch(
  "/:id/review",
  ...adminOnly,
  StudentApplicationControllers.reviewApplication,
);

/**
 * REQUEST CORRECTION OTP
 */
router.post(
  "/correction/request-otp",
  validateRequest(requestCorrectionOTPRequestSchema),
  StudentApplicationControllers.requestCorrectionOTP,
);

/**
 * VERIFY CORRECTION OTP
 */
router.post(
  "/correction/verify-otp",
  validateRequest(verifyCorrectionOTPRequestSchema),
  StudentApplicationControllers.verifyCorrectionOTP,
);

/**
 * RESUBMIT STUDENT APPLICATION
 */
router.patch(
  "/:applicationNumber/correction",
  // optionalStudentAuthMiddleware,
  validateMultipart(correctStudentApplicationRequestSchema),
  StudentApplicationControllers.resubmitStudentApplication,
);

/**
 * GET APPLICATION BY ID
 */
router.get(
  "/:id",
  ...adminOnly,
  StudentApplicationControllers.getSingleStudentApplication,
);

export const StudentApplicationRoutes = router;
