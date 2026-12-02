import { z } from "zod";

import { TESTIMONIAL_STATUS } from "./testimonial.constant.js";

// Student information is fetched by the service.
// The client supplies only the student ID and academic session.

const createTestimonialValidationSchema = z.object({
  studentId: z.string().trim().min(1, "Student ID is required"),

  academicSession: z.string().trim().min(1, "Academic session is required"),

  purpose: z.string().trim().min(1, "Purpose is required"),

  examination: z.string().trim().optional(),

  result: z.string().trim().optional(),

  leavingDate: z.coerce.date().nullable().optional(),

  testimonialContent: z
    .string()
    .trim()
    .min(1, "Testimonial content is required"),
});

const updateTestimonialSchema = z
  .object({
    purpose: z.string().trim().min(1).optional(),
    testimonialContent: z.string().trim().min(1).optional(),
  })
  .strict();

const testimonialIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid testimonial ID"),
  }),
});

const testimonialRemarksValidationSchema = z.object({
  body: z.object({
    remarks: z.string().trim().optional(),
  }),
});

const testimonialCancellationValidationSchema = z.object({
  body: z.object({
    reason: z.string().trim().min(1, "Reason is required"),
  }),
});

const testimonialCreateValidationSchema = z.object({
  body: createTestimonialValidationSchema,
});

const testimonialUpdateValidationSchema = z.object({
  body: updateTestimonialSchema,
});

const testimonialListQueryValidationSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(100).optional(),
    search: z.string().optional(),
    status: z.nativeEnum(TESTIMONIAL_STATUS).optional(),
    isPublished: z.enum(["true", "false"]).optional(),
  }),
});

export const TestimonialValidation = {
  testimonialCreateValidationSchema,
  testimonialUpdateValidationSchema,
  testimonialIdSchema,
  testimonialRemarksValidationSchema,
  testimonialCancellationValidationSchema,
  testimonialListQueryValidationSchema,
};
