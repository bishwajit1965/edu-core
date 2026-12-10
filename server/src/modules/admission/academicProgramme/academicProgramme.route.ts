import { Router } from "express";
import { AcademicProgrammeControllers } from "./academicProgramme.controller.js";

import {
  createAcademicProgrammeRequestSchema,
  updateAcademicProgrammeRequestSchema,
  updateAcademicProgrammeStatusRequestSchema,
} from "./academicProgramme.validation.js";
import authMiddleware from "../../../middlewares/auth.middleware.js";
import authorize from "../../../middlewares/authorize.js";
import validateRequest from "../../../middlewares/validateRequest.js";
import { USER_ROLE } from "../../auth/auth.constant.js";

const router = Router();

const adminOnly = [authMiddleware, authorize(USER_ROLE.ADMIN)];

// Create academic programme
router.post(
  "/",
  ...adminOnly,
  validateRequest(createAcademicProgrammeRequestSchema),
  AcademicProgrammeControllers.createAcademicProgramme,
);

// Get all academic programmes
router.get(
  "/",
  ...adminOnly,
  AcademicProgrammeControllers.getAllAcademicProgrammes,
);

// Get single academic programme
router.get(
  "/:id",
  ...adminOnly,
  AcademicProgrammeControllers.getSingleAcademicProgramme,
);

// Update academic programme
router.patch(
  "/:id",
  ...adminOnly,
  validateRequest(updateAcademicProgrammeRequestSchema),
  AcademicProgrammeControllers.updateAcademicProgramme,
);

// Update programme status
router.patch(
  "/:id/status",
  ...adminOnly,
  validateRequest(updateAcademicProgrammeStatusRequestSchema),
  AcademicProgrammeControllers.updateAcademicProgrammeStatus,
);

// Soft delete academic programme
router.delete(
  "/:id",
  ...adminOnly,
  AcademicProgrammeControllers.deleteAcademicProgramme,
);
// Revoke Soft deleted academic programme
router.patch(
  "/:id/revoke",
  ...adminOnly,
  AcademicProgrammeControllers.revokeAcademicProgramme,
);

export const AcademicProgrammeRoutes = router;
