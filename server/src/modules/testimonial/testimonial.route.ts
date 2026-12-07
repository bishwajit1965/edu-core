import express from "express";
import { TestimonialController } from "./testimonial.controller.js";
import validateRequest from "../../middlewares/validateRequest.js";
import { TestimonialValidation } from "./testimonial.validation.js";
import { USER_ROLE } from "../auth/auth.constant.js";
import authorize from "../../middlewares/authorize.js";
import authMiddleware from "../../middlewares/auth.middleware.js";

const router = express.Router();

const adminOnly = [authMiddleware, authorize(USER_ROLE.ADMIN)];

/***=====================================
 *  PUBLIC ROUTES
 * =====================================*/

/***=====================================
 *  ADMIN ONLY ROUTES
 * =====================================*/

// Create testimonial
router.post(
  "/",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialCreateValidationSchema),
  TestimonialController.createTestimonial,
);

// Retrieve testimonials
router.get(
  "/",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialListQueryValidationSchema),
  TestimonialController.getAllTestimonials,
);

router.get(
  "/:id",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialIdSchema),
  TestimonialController.getTestimonialById,
);

// Update draft or returned testimonial
router.patch(
  "/:id",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialUpdateValidationSchema),
  TestimonialController.updateTestimonial,
);

// Submit for Principal's review
router.patch(
  "/:id/submit",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialIdSchema),
  TestimonialController.submitTestimonial,
);

// Principal's review actions
router.patch(
  "/:id/approve",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialRemarksValidationSchema),
  TestimonialController.approveTestimonial,
);

router.patch(
  "/:id/return",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialRemarksValidationSchema),
  TestimonialController.returnTestimonial,
);

router.patch(
  "/:id/reject",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialRemarksValidationSchema),
  TestimonialController.rejectTestimonial,
);

// Publication controls
router.patch(
  "/:id/publish",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialIdSchema),
  TestimonialController.publishTestimonial,
);

router.patch(
  "/:id/unpublish",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialIdSchema),
  TestimonialController.unpublishTestimonial,
);

// Cancellation
router.patch(
  "/:id/cancel",
  ...adminOnly,
  validateRequest(
    TestimonialValidation.testimonialCancellationValidationSchema,
  ),
  TestimonialController.cancelTestimonial,
);

// Revocation of an approved testimonial
router.patch(
  "/:id/revoke",
  ...adminOnly,
  validateRequest(
    TestimonialValidation.testimonialCancellationValidationSchema,
  ),
  TestimonialController.revokeTestimonial,
);

// Soft delete a draft testimonial
router.delete(
  "/:id",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialIdSchema),
  TestimonialController.deleteTestimonial,
);

// Generate PDF
// Generate testimonial PDF
router.get(
  "/:id/pdf",
  ...adminOnly,
  validateRequest(TestimonialValidation.testimonialIdSchema),
  TestimonialController.generateTestimonialPDF,
);

export const TestimonialRoutes = router;
