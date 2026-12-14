import { Router } from "express";

import { AdmissionProgrammeControllers } from "./admissionProgramme.controller.js";

import {
  createAdmissionProgrammeRequestSchema,
  updateAdmissionProgrammeRequestSchema,
  updateAdmissionProgrammeStatusRequestSchema,
} from "./admissionProgramme.validation.js";

import authMiddleware from "../../../middlewares/auth.middleware.js";
import authorize from "../../../middlewares/authorize.js";
import validateRequest from "../../../middlewares/validateRequest.js";

import { USER_ROLE } from "../../auth/auth.constant.js";

const router = Router();

const adminOnly = [authMiddleware, authorize(USER_ROLE.ADMIN)];

// Create admission programme
router.post(
  "/",
  ...adminOnly,
  validateRequest(createAdmissionProgrammeRequestSchema),
  AdmissionProgrammeControllers.createAdmissionProgramme,
);

// Get all admission programmes
router.get(
  "/",
  ...adminOnly,
  AdmissionProgrammeControllers.getAllAdmissionProgrammes,
);

// Public route — no authentication required
router.get(
  "/public",
  AdmissionProgrammeControllers.getAllPublicAdmissionProgrammes,
);

// Get single admission programme
router.get(
  "/:id",
  ...adminOnly,
  AdmissionProgrammeControllers.getSingleAdmissionProgramme,
);

// Update admission programme
router.patch(
  "/:id",
  ...adminOnly,
  validateRequest(updateAdmissionProgrammeRequestSchema),
  AdmissionProgrammeControllers.updateAdmissionProgramme,
);

// Open or close admission
router.patch(
  "/:id/status",
  ...adminOnly,
  validateRequest(updateAdmissionProgrammeStatusRequestSchema),
  AdmissionProgrammeControllers.updateAdmissionProgrammeStatus,
);

// Soft delete admission programme
router.delete(
  "/:id",
  ...adminOnly,
  AdmissionProgrammeControllers.deleteAdmissionProgramme,
);

export const AdmissionProgrammeRoutes = router;
