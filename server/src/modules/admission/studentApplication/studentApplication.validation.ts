import { z } from "zod";

const parseJson = (value: unknown) => {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const applicationAddressSchema = z
  .object({
    village: z.string().trim().min(1).max(100),
    postOffice: z.string().trim().min(1).max(100),
    postCode: z.string().trim().min(1).max(20),
    upazila: z.string().trim().min(1).max(100),
    district: z.string().trim().min(1).max(100),
  })
  .strict();

const multipartAddressSchema = z.preprocess(
  parseJson,
  applicationAddressSchema,
);

const documentTypesSchema = z.preprocess(
  parseJson,
  z
    .array(
      z.enum([
        "PHOTOGRAPH",
        "BIRTH_CERTIFICATE",
        "PASS_CERTIFICATE",
        "MARKSHEET",
        "TESTIMONIAL",
        "TRANSFER_CERTIFICATE",
        "OTHER",
      ]),
    )
    .optional(),
);

export const createStudentApplicationValidationSchema = z
  .object({
    admissionProgramme: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid admission programme ID"),

    name: z.string().trim().min(2).max(120),

    dateOfBirth: z.coerce.date(),

    gender: z.enum(["MALE", "FEMALE", "OTHER"]),

    studentEmail: z.string().trim().email(),

    studentId: z.string().trim().min(1),

    fatherName: z.string().trim().min(2).max(120),

    fatherOccupation: z.string().trim().min(2).max(100),

    fatherNationalId: z
      .string()
      .trim()
      .regex(/^(\d{10}|\d{13}|\d{17})$/, "Invalid NID number")
      .optional()
      .or(z.literal("")),

    motherName: z.string().trim().min(2).max(120),

    motherOccupation: z.string().trim().min(2).max(100),

    guardianMobile: z
      .string()
      .trim()
      .regex(/^(?:\+?88)?01[3-9]\d{8}$/, "Invalid Bangladesh mobile number"),

    yearlyFamilyIncome: z.coerce.number().min(0).optional(),

    presentAddress: multipartAddressSchema,

    permanentAddress: multipartAddressSchema,

    isPermanentAddressSame: z.preprocess(
      (value) => value === "true" || value === true,
      z.boolean(),
    ),

    previousInstitution: z.string().trim().min(2).max(150),

    previousClass: z.string().trim().min(1).max(100),

    previousRoll: z.string().trim().max(50).optional(),

    previousRegistrationNumber: z.string().trim().max(50).optional(),

    previousGPA: z.coerce.number().min(0).max(5).optional(),

    documentTypes: documentTypesSchema,
  })
  .strict();

// Validation for applicant corrections and resubmission.
// All editable application fields are optional.
export const correctStudentApplicationValidationSchema =
  createStudentApplicationValidationSchema
    .omit({
      admissionProgramme: true,
      studentEmail: true,
    })
    .partial()
    .strict();

// Request correction OTP
export const requestCorrectionOTPValidationSchema = z
  .object({
    applicationNumber: z.string().trim().min(1),
    email: z.string().trim().email(),
  })
  .strict();

export const requestCorrectionOTPRequestSchema = z.object({
  body: requestCorrectionOTPValidationSchema,
});

// Verify correction OTP
export const verifyCorrectionOTPValidationSchema = z
  .object({
    applicationNumber: z.string().trim().min(1),
    email: z.string().trim().email(),
    otp: z.string().trim().length(6),
  })
  .strict();

export const verifyCorrectionOTPRequestSchema = z.object({
  body: verifyCorrectionOTPValidationSchema,
});

export const correctStudentApplicationRequestSchema = z.object({
  body: correctStudentApplicationValidationSchema,
});

export const createStudentApplicationRequestSchema = z.object({
  body: createStudentApplicationValidationSchema,
});
