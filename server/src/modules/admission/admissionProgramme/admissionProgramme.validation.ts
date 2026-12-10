import { z } from "zod";
import { ADMISSION_DOCUMENT_TYPES } from "./admissionProgramme.constants.js";

const documentRequirementSchema = z
  .object({
    documentType: z.enum(ADMISSION_DOCUMENT_TYPES),
    label: z.string().trim().min(2).max(100),
    isRequired: z.boolean().default(true),
    allowedMimeTypes: z
      .array(z.string().trim().min(1))
      .min(1)
      .default(["application/pdf", "image/jpeg", "image/png"]),
    maxSizeInMB: z.number().min(1).max(20).default(2),
  })
  .strict();

const eligibilitySchema = z
  .object({
    minimumAge: z.number().min(0).max(100).optional(),
    maximumAge: z.number().min(0).max(100).optional(),
    previousQualification: z.string().trim().max(100).optional(),
    minimumGPA: z.number().min(0).max(5).optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.minimumAge === undefined ||
      data.maximumAge === undefined ||
      data.minimumAge <= data.maximumAge,
    {
      message: "Minimum age cannot exceed maximum age",
      path: ["minimumAge"],
    },
  );

export const createAdmissionProgrammeValidationSchema = z
  .object({
    academicProgramme: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid academic programme ID"),

    academicSession: z.string().trim().min(1).max(50),

    applicationStartDate: z.coerce.date(),

    applicationEndDate: z.coerce.date(),

    isAdmissionOpen: z.boolean().default(false),

    eligibility: eligibilitySchema.default({}),

    requiredDocuments: z.array(documentRequirementSchema).default([]),
  })
  .strict()
  .refine((data) => data.applicationStartDate <= data.applicationEndDate, {
    message: "Application start date cannot be after the end date",
    path: ["applicationEndDate"],
  });

export const updateAdmissionProgrammeValidationSchema = z
  .object({
    academicProgramme: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid academic programme ID")
      .optional(),

    academicSession: z.string().trim().min(1).max(50).optional(),

    applicationStartDate: z.coerce.date().optional(),

    applicationEndDate: z.coerce.date().optional(),

    isAdmissionOpen: z.boolean().optional(),

    eligibility: eligibilitySchema.optional(),

    requiredDocuments: z.array(documentRequirementSchema).optional(),
  })
  .strict();

export const updateAdmissionProgrammeStatusValidationSchema = z
  .object({
    isAdmissionOpen: z.boolean(),
  })
  .strict();

// validateRequest requires body wrappers in this project.

export const createAdmissionProgrammeRequestSchema = z.object({
  body: createAdmissionProgrammeValidationSchema,
});

export const updateAdmissionProgrammeRequestSchema = z.object({
  body: updateAdmissionProgrammeValidationSchema,
});

export const updateAdmissionProgrammeStatusRequestSchema = z.object({
  body: updateAdmissionProgrammeStatusValidationSchema,
});
