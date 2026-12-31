import { z } from "zod";

const optionalDate = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.coerce.date().optional(),
);

const updateExpiryDate = z.preprocess(
  (value) => (value === "" ? null : value),
  z.coerce.date().nullable().optional(),
);

const classRoutineFields = {
  title: z.string().trim().min(2).max(150),

  academicSession: z.string().trim().min(1).max(50),

  academicProgramme: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid academic programme ID"),

  effectiveDate: z.coerce.date(),

  expiryDate: optionalDate,

  comment: z.string().trim().max(500).optional(),
};

export const createClassRoutineValidationSchema = z
  .object(classRoutineFields)
  .strict()
  .refine((data) => !data.expiryDate || data.effectiveDate <= data.expiryDate, {
    message: "Effective date cannot be after expiry date",
    path: ["expiryDate"],
  });

export const updateClassRoutineValidationSchema = z
  .object({
    title: classRoutineFields.title.optional(),
    academicSession: classRoutineFields.academicSession.optional(),
    academicProgramme: classRoutineFields.academicProgramme.optional(),
    effectiveDate: classRoutineFields.effectiveDate.optional(),
    expiryDate: updateExpiryDate,
    comment: classRoutineFields.comment.nullable().optional(),
  })
  .strict();

export const updateClassRoutineStatusValidationSchema = z
  .object({
    status: z.enum(["DRAFT", "PUBLISHED"]),
  })
  .strict();

export const withdrawClassRoutineValidationSchema = z
  .object({
    withdrawalReason: z.string().trim().min(5).max(500),
  })
  .strict();

export const createClassRoutineRequestSchema = z.object({
  body: createClassRoutineValidationSchema,
});

export const updateClassRoutineRequestSchema = z.object({
  body: updateClassRoutineValidationSchema,
});

export const updateClassRoutineStatusRequestSchema = z.object({
  body: updateClassRoutineStatusValidationSchema,
});

export const withdrawClassRoutineRequestSchema = z.object({
  body: withdrawClassRoutineValidationSchema,
});
