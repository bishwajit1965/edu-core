import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import authorize from "../../middlewares/authorize.js";
import { USER_ROLE } from "../auth/auth.constant.js";
import upload from "../media/media.middleware.js";
import { GalleryController } from "./gallery.controller.js";

const router = Router();

const adminOnly = [authMiddleware, authorize(USER_ROLE.ADMIN)];

// Public route
router.get("/public", GalleryController.getPublicGalleryController);

// Admin routes
router.post(
  "/",
  ...adminOnly,
  upload.array("files", 10),
  GalleryController.createGalleryController,
);

router.get("/", ...adminOnly, GalleryController.getAllGalleryController);

router.get("/:id", ...adminOnly, GalleryController.getGalleryByIdController);

router.patch(
  "/:id",
  ...adminOnly,
  upload.array("files", 10),
  GalleryController.updateGalleryController,
);

router.patch(
  "/:id/status",
  ...adminOnly,
  GalleryController.updateGalleryStatusController,
);

router.delete(
  "/:id",
  ...adminOnly,
  GalleryController.softDeleteGalleryController,
);

router.patch(
  "/:id/restore",
  ...adminOnly,
  GalleryController.restoreGalleryController,
);

router.delete(
  "/:id/permanent",
  ...adminOnly,
  GalleryController.permanentlyDeleteGalleryController,
);

export const GalleryRoutes = router;
