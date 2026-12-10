import { z } from "zod";
import { ACADEMIC_PROGRAMME_LEVELS } from "./academic.constants.js";

export const createAcademicProgrammeValidationSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    code: z
      .string()
      .trim()
      .min(2)
      .max(20)
      .regex(/^[A-Za-z0-9_-]+$/, "Invalid programme code"),
    level: z.enum(ACADEMIC_PROGRAMME_LEVELS),
    description: z.string().trim().max(500).optional(),
  })
  .strict();

export const updateAcademicProgrammeValidationSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    code: z
      .string()
      .trim()
      .min(2)
      .max(20)
      .regex(/^[A-Za-z0-9_-]+$/, "Invalid programme code")
      .optional(),
    level: z.enum(ACADEMIC_PROGRAMME_LEVELS).optional(),
    description: z.string().trim().max(500).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export const updateAcademicProgrammeStatusValidationSchema = z
  .object({
    isActive: z.boolean(),
  })
  .strict();

export const createAcademicProgrammeRequestSchema = z.object({
  body: createAcademicProgrammeValidationSchema,
});

export const updateAcademicProgrammeRequestSchema = z.object({
  body: updateAcademicProgrammeValidationSchema,
});

export const updateAcademicProgrammeStatusRequestSchema = z.object({
  body: updateAcademicProgrammeStatusValidationSchema,
});
