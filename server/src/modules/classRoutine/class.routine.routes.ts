import { Router } from "express";
import { ClassRoutineControllers } from "./class.routine.controller.js";
import {
  createClassRoutineRequestSchema,
  updateClassRoutineRequestSchema,
  updateClassRoutineStatusRequestSchema,
  withdrawClassRoutineRequestSchema,
} from "./class.routine.validation.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import upload from "../media/media.middleware.js";
import { USER_ROLE } from "../auth/auth.constant.js";

const router = Router();

const adminOnly = [authMiddleware, authorize(USER_ROLE.ADMIN)];

// Create class routine
router.post(
  "/",
  ...adminOnly,
  upload.single("routineFile"),
  validateRequest(createClassRoutineRequestSchema),
  ClassRoutineControllers.createClassRoutine,
);

// Get all class routines (Admin)
router.get("/", ...adminOnly, ClassRoutineControllers.getAllClassRoutines);

// Get published routines (Student)
// Student authentication middleware will be added here.

// Get single class routine
router.get("/:id", ...adminOnly, ClassRoutineControllers.getSingleClassRoutine);

// Update class routine
router.patch(
  "/:id",
  ...adminOnly,
  upload.single("routineFile"),
  validateRequest(updateClassRoutineRequestSchema),
  ClassRoutineControllers.updateClassRoutine,
);

// Publish or unpublish class routine
router.patch(
  "/:id/status",
  ...adminOnly,
  validateRequest(updateClassRoutineStatusRequestSchema),
  ClassRoutineControllers.updateClassRoutineStatus,
);

// Withdraw class routine
router.patch(
  "/:id/withdraw",
  ...adminOnly,
  validateRequest(withdrawClassRoutineRequestSchema),
  ClassRoutineControllers.withdrawClassRoutine,
);

// Soft delete class routine
router.delete("/:id", ...adminOnly, ClassRoutineControllers.deleteClassRoutine);

export const ClassRoutineRoutes = router;
