import { createHash } from "crypto";
import { Types } from "mongoose";

import AppError from "../../../errors/AppError.js";
import { redisClient } from "../../../database/redis.js";
import { generateOTP } from "../../../utils/generateOTP.js";
import { sendOTPEmail } from "../../../utils/sendOTPEmail.js";
import { uploadMedia, deleteMedia } from "../../media/index.js";

import { AdmissionProgramme } from "../admissionProgramme/admissionProgramme.model.js";
import { StudentApplication } from "./studentApplication.model.js";
import {
  STUDENT_APPLICATION_STATUSES,
  type StudentApplicationStatus,
} from "./studentApplication.constants.js";
import { Student } from "../../students/students.model.js";
import { sendStudentApplicationCorrectionEmail } from "../../../utils/sendStudentApplicationCorrectionEmail.js";

const OTP_EXPIRES_IN = 300;
const OTP_RESEND_COOLDOWN = 60;
const OTP_MAX_ATTEMPTS = 5;
const VERIFIED_EMAIL_EXPIRES_IN = 1800;

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const hashOTP = (otp: string) => createHash("sha256").update(otp).digest("hex");

const getOTPKey = (email: string) =>
  `otp:student-application:${normalizeEmail(email)}`;

const getVerifiedEmailKey = (email: string) =>
  `student-application:verified:${normalizeEmail(email)}`;

const getCorrectionOTPKey = (applicationId: string) =>
  `otp:student-application:correction:${applicationId}`;

const getCorrectionVerifiedKey = (applicationId: string) =>
  `student-application:correction:verified:${applicationId}`;

/**
 * Request application email OTP.
 */
const requestApplicationOTPService = async (email: string) => {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    throw new AppError(400, "Email is required");
  }

  const otpKey = getOTPKey(normalizedEmail);
  const cooldownKey = `${otpKey}:cooldown`;

  const cooldown = await redisClient.get(cooldownKey);

  if (cooldown) {
    throw new AppError(429, "Please wait before requesting another OTP");
  }

  const otp = generateOTP();

  await redisClient.set(otpKey, hashOTP(otp), {
    EX: OTP_EXPIRES_IN,
  });

  await redisClient.set(cooldownKey, "1", {
    EX: OTP_RESEND_COOLDOWN,
  });

  try {
    await sendOTPEmail(normalizedEmail, otp);
  } catch (error) {
    await redisClient.del(otpKey);
    await redisClient.del(cooldownKey);
    throw error;
  }

  return {
    email: normalizedEmail,
    message: "OTP has been sent to your email",
    expiresIn: OTP_EXPIRES_IN,
  };
};

/**
 * Verify application email OTP.
 */
const verifyApplicationOTPService = async (email: string, otp: string) => {
  const normalizedEmail = normalizeEmail(email);

  const otpKey = getOTPKey(normalizedEmail);

  const attemptsKey = `${otpKey}:attempts`;

  const storedOTP = await redisClient.get(otpKey);

  if (!storedOTP) {
    throw new AppError(400, "OTP is invalid or expired");
  }

  const attempts = Number((await redisClient.get(attemptsKey)) || 0);

  if (attempts >= OTP_MAX_ATTEMPTS) {
    await redisClient.del(otpKey);
    await redisClient.del(attemptsKey);

    throw new AppError(429, "Maximum OTP verification attempts exceeded");
  }

  if (hashOTP(otp) !== storedOTP) {
    const nextAttempts = attempts + 1;

    await redisClient.set(attemptsKey, String(nextAttempts), {
      EX: OTP_EXPIRES_IN,
    });

    throw new AppError(400, "Incorrect OTP");
  }

  await redisClient.del(otpKey);
  await redisClient.del(attemptsKey);

  await redisClient.set(getVerifiedEmailKey(normalizedEmail), "true", {
    EX: VERIFIED_EMAIL_EXPIRES_IN,
  });

  return {
    email: normalizedEmail,
    emailVerified: true,
    message: "Email verified successfully",
  };
};

/**
 * Find an existing student using the applicant's OTP-verified email.
 * Returns a prefill candidate; email verification alone does not
 * establish the applicant's identity.
 */
const findExistingStudentForApplicationService = async (email: string) => {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    throw new AppError(400, "Email is required");
  }

  const isEmailVerified = await redisClient.get(
    getVerifiedEmailKey(normalizedEmail),
  );

  if (!isEmailVerified) {
    throw new AppError(403, "Please verify your email first");
  }

  const students = await Student.find({
    studentEmail: normalizedEmail,
    isDeleted: false,
  })
    .select(
      [
        "studentId",
        "name",
        "studentEmail",
        "dateOfBirth",
        "gender",
        "photo",
        "fatherName",
        "fatherOccupation",
        "fatherNationalId",
        "motherName",
        "motherOccupation",
        "yearlyFamilyIncome",
        "guardians",
        "presentAddress",
        "permanentAddress",
      ].join(" "),
    )
    .lean();

  if (students.length === 0) {
    return {
      existingStudentFound: false,
      message: "No existing student record found",
      prefill: null,
    };
  }

  if (students.length > 1) {
    return {
      existingStudentFound: true,
      ambiguousMatch: true,
      message:
        "Multiple student records use this email. Identity verification is required.",
      prefill: null,
    };
  }

  const student = students[0];

  return {
    existingStudentFound: true,
    ambiguousMatch: false,
    identityConfirmationRequired: true,
    message: "Existing student record found",
    prefill: {
      name: student?.name,
      studentEmail: student?.studentEmail,
      dateOfBirth: student?.dateOfBirth,
      gender: student?.gender,
      fatherName: student?.fatherName,
      fatherOccupation: student?.fatherOccupation,
      fatherNationalId: student?.fatherNationalId,
      motherName: student?.motherName,
      motherOccupation: student?.motherOccupation,
      yearlyFamilyIncome: student?.yearlyFamilyIncome,
      guardianMobile: student?.guardians?.[0]?.phone ?? "",
    },
    existingStudent: {
      studentId: student?.studentId,
      presentAddress: student?.presentAddress,
      permanentAddress: student?.permanentAddress,
      photo: student?.photo,
    },
  };
};

/**
 * Create student application.
 *
 * Multer field names:
 * - photograph: single file
 * - documents: multiple files
 *
 * Each document's type must be supplied in documentTypes,
 * as a JSON array matching the order of the uploaded documents.
 */
const createStudentApplicationService = async (
  payload: Record<string, any>,
  files: {
    photograph?: Express.Multer.File[];
    documents?: Express.Multer.File[];
  },
) => {
  const email = normalizeEmail(payload.studentEmail);

  const isEmailVerified = await redisClient.get(getVerifiedEmailKey(email));

  if (!isEmailVerified) {
    throw new AppError(
      400,
      "Please verify your email before submitting the application",
    );
  }

  const existingStudents = await Student.find({
    studentEmail: email,
    isDeleted: false,
  })
    .select("_id studentId fatherNationalId")
    .lean();

  if (existingStudents.length > 1) {
    throw new AppError(
      409,
      "Multiple student records found. Please contact the administration.",
    );
  }

  const existingStudent = existingStudents[0];

  if (existingStudent) {
    if (
      !payload.studentId ||
      payload.studentId !== existingStudent.studentId ||
      !payload.fatherNationalId ||
      payload.fatherNationalId !== existingStudent.fatherNationalId
    ) {
      throw new AppError(
        403,
        "Existing student identity could not be confirmed. Please contact the administration.",
      );
    }
  }

  const admissionProgramme = await AdmissionProgramme.findOne({
    _id: payload.admissionProgramme,
    isDeleted: false,
    isAdmissionOpen: true,
  });

  if (!admissionProgramme) {
    throw new AppError(404, "Admission programme is unavailable");
  }

  const now = new Date();

  if (
    now < new Date(admissionProgramme.applicationStartDate) ||
    now > new Date(admissionProgramme.applicationEndDate)
  ) {
    throw new AppError(400, "The application period is not currently open");
  }

  const existingApplication = await StudentApplication.findOne({
    admissionProgramme: admissionProgramme._id,
    studentEmail: email,
    isDeleted: false,
  });

  if (existingApplication) {
    throw new AppError(
      409,
      "An application already exists with this email for this programme",
    );
  }

  const photographFile = files.photograph?.[0];

  if (!photographFile) {
    throw new AppError(400, "Student photograph is required");
  }

  const uploadedMedia: {
    publicId: string;
    resourceType: "image" | "raw" | "video";
  }[] = [];

  try {
    const photograph = await uploadMedia(photographFile, {
      folder: "educore/student-applications/photographs",
      resourceType: "image",
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
      maxFileSizeBytes: 5 * 1024 * 1024,
    });

    uploadedMedia.push({
      publicId: photograph.publicId,
      resourceType: photograph.resourceType,
    });

    const documentFiles = files.documents || [];

    const documentTypes: string[] = payload.documentTypes || [];

    console.log("APPLICATION DOCUMENT DEBUG:", {
      documentTypes: payload.documentTypes,
      documentTypesType: typeof payload.documentTypes,
      isArray: Array.isArray(payload.documentTypes),
      documentFilesCount: documentFiles.length,
      documentFiles: documentFiles.map((file) => ({
        fieldname: file.fieldname,
        originalname: file.originalname,
      })),
    });

    if (documentFiles.length !== documentTypes.length) {
      throw new AppError(
        400,
        "Document types must match the uploaded documents",
      );
    }

    const uploadedDocuments: {
      documentType: string;
      label: string;
      url: string;
      publicId: string;
      resourceType: "raw" | "image";
      format?: string;
      bytes?: number;
    }[] = [];

    for (let i = 0; i < documentFiles.length; i++) {
      const file = documentFiles[i];
      const documentType = documentTypes[i];

      if (!file || !documentType) {
        throw new AppError(
          400,
          "Document types must match the uploaded documents",
        );
      }

      const requirement = admissionProgramme.requiredDocuments.find(
        (item) => item.documentType === documentType,
      );

      if (!requirement) {
        throw new AppError(400, `Document type ${documentType} is not allowed`);
      }

      if (
        requirement.allowedMimeTypes.length > 0 &&
        !requirement.allowedMimeTypes.includes(file.mimetype)
      ) {
        throw new AppError(400, `Invalid file type for ${requirement.label}`);
      }

      const maxSize = requirement.maxSizeInMB * 1024 * 1024;

      if (file.size > maxSize) {
        throw new AppError(
          400,
          `${requirement.label} exceeds the allowed file size`,
        );
      }

      const resourceType =
        file.mimetype === "application/pdf" ? "raw" : "image";

      const uploaded = await uploadMedia(file, {
        folder: "educore/student-applications/documents",
        resourceType,
        allowedMimeTypes: requirement.allowedMimeTypes,
        maxFileSizeBytes: maxSize,
      });

      uploadedMedia.push({
        publicId: uploaded.publicId,
        resourceType: uploaded.resourceType,
      });

      uploadedDocuments.push({
        documentType,
        label: requirement.label,
        url: uploaded.url,
        publicId: uploaded.publicId,
        resourceType,
        ...(uploaded.format !== undefined && { format: uploaded.format }),
        ...(uploaded.bytes !== undefined && { bytes: uploaded.bytes }),
      });
    }

    for (const requirement of admissionProgramme.requiredDocuments) {
      // Photograph is uploaded separately.
      if (requirement.documentType === "PHOTOGRAPH") {
        continue;
      }

      if (
        requirement.isRequired &&
        !documentTypes.includes(requirement.documentType)
      ) {
        throw new AppError(400, `${requirement.label} is required`);
      }
    }

    const applicationNumber = `APP-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000,
    )}`;

    const application = await StudentApplication.create({
      ...payload,

      studentEmail: email,
      emailVerified: true,
      applicationNumber,

      existingStudent: existingStudent?._id ?? null,
      studentId: existingStudent?.studentId,

      photo: {
        documentType: "PHOTOGRAPH",
        label: "Student Photograph",
        url: photograph.url,
        publicId: photograph.publicId,
        resourceType: "image",
        ...(photograph.format !== undefined && { format: photograph.format }),
        ...(photograph.bytes !== undefined && { bytes: photograph.bytes }),
      },
      documents: uploadedDocuments,
      status: "SUBMITTED",
      admissionProgramme: new Types.ObjectId(payload.admissionProgramme),
    } as any);

    try {
      await redisClient.del(getVerifiedEmailKey(email));
    } catch (error) {
      console.error("Failed to clear verified email key:", error);
    }

    return application;
  } catch (error) {
    await Promise.all(
      uploadedMedia.map((media) =>
        deleteMedia(media.publicId, media.resourceType),
      ),
    );

    throw error;
  }
};

/**
 * Get all student applications.
 * Supports pagination and filtering.
 */
const getAllStudentApplicationsService = async (query: Record<string, any>) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {
    isDeleted: false,
  };

  // Filter by application status.
  if (query.status) {
    if (!STUDENT_APPLICATION_STATUSES.includes(query.status)) {
      throw new AppError(400, "Invalid application status");
    }

    filter.status = query.status;
  }

  // Filter by admission programme.
  if (query.admissionProgramme) {
    if (!Types.ObjectId.isValid(query.admissionProgramme)) {
      throw new AppError(400, "Invalid admission programme ID");
    }

    filter.admissionProgramme = query.admissionProgramme;
  }

  const [applications, total] = await Promise.all([
    StudentApplication.find(filter)
      .populate({
        path: "admissionProgramme",
        populate: {
          path: "academicProgramme",
          select: "name code level",
        },
      })
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    StudentApplication.countDocuments(filter),
  ]);

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    applications,
  };
};

/**
 * Get a single student application by ID.
 */
const getSingleStudentApplicationService = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid student application ID");
  }

  const application = await StudentApplication.findOne({
    _id: id,
    isDeleted: false,
  })
    .populate({
      path: "admissionProgramme",
      populate: {
        path: "academicProgramme",
        select: "name code level",
      },
    })
    .populate("reviewedBy", "name email");

  if (!application) {
    throw new AppError(404, "Student application not found");
  }

  return application;
};

const reviewStudentApplicationService = async (
  id: string,
  payload: {
    status: StudentApplicationStatus;
    adminRemarks?: string;
    correctionMessage?: string;
  },
  adminId: string,
) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid student application ID");
  }

  if (!Types.ObjectId.isValid(adminId)) {
    throw new AppError(400, "Invalid administrator ID");
  }

  const application = await StudentApplication.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!application) {
    throw new AppError(404, "Student application not found");
  }

  const allowedTransitions: Record<
    StudentApplicationStatus,
    StudentApplicationStatus[]
  > = {
    SUBMITTED: ["UNDER_REVIEW"],
    UNDER_REVIEW: ["APPROVED", "CORRECTION_REQUIRED", "REJECTED"],
    CORRECTION_REQUIRED: [],
    APPROVED: [],
    RESUBMITTED: ["UNDER_REVIEW"],
    REJECTED: [],
  };

  if (!allowedTransitions[application.status].includes(payload.status)) {
    throw new AppError(
      400,
      `Cannot change application status from ${application.status} to ${payload.status}`,
    );
  }

  if (
    payload.status === "CORRECTION_REQUIRED" &&
    !payload.correctionMessage?.trim()
  ) {
    throw new AppError(400, "Correction message is required");
  }

  const reviewedAt = new Date();
  const reviewedBy = new Types.ObjectId(adminId);

  const adminRemarks = payload.adminRemarks?.trim() ?? "";

  const correctionMessage =
    payload.status === "CORRECTION_REQUIRED"
      ? (payload.correctionMessage?.trim() ?? "")
      : "";

  application.status = payload.status;
  application.adminRemarks = adminRemarks;
  application.correctionMessage = correctionMessage;

  application.reviewedBy = reviewedBy;
  application.reviewedAt = reviewedAt;

  // Preserves this review in the history.
  application.reviewHistory.push({
    status: payload.status,
    adminRemarks,
    correctionMessage,
    reviewedAt,
    reviewedBy,
  });

  await application.save();

  // Sends email to the student for application correction
  if (payload.status === "CORRECTION_REQUIRED") {
    const frontEndUrl = process.env.CLIENT_URL?.replace(/\/$/, "");

    if (!frontEndUrl) {
      throw new AppError(500, "CLIENT_URL is not configured");
    }

    const correctionUrl = `${frontEndUrl}/student-application/correction/${application.applicationNumber}`;

    await sendStudentApplicationCorrectionEmail({
      email: application.studentEmail,
      applicationNumber: application.applicationNumber,
      correctionMessage,
      correctionUrl,
    });
  }

  return application;
};

const requestCorrectionOTPService = async (
  applicationNumber: string,
  email: string,
) => {
  const normalizedEmail = normalizeEmail(email);

  const application = await StudentApplication.findOne({
    applicationNumber,
    studentEmail: normalizedEmail,
    isDeleted: false,
  });

  if (!application) {
    throw new AppError(404, "Application not found");
  }

  if (application.status !== "CORRECTION_REQUIRED") {
    throw new AppError(400, "This application is not awaiting correction");
  }

  const applicationId = application._id.toString();

  const otpKey = getCorrectionOTPKey(applicationId);

  const cooldownKey = `${otpKey}:cooldown`;

  const attemptsKey = `${otpKey}:attempts`;

  if (await redisClient.get(cooldownKey)) {
    throw new AppError(429, "Please wait before requesting another OTP");
  }

  const otp = generateOTP();

  await redisClient.set(otpKey, hashOTP(otp), {
    EX: OTP_EXPIRES_IN,
  });

  await redisClient.set(cooldownKey, "1", {
    EX: OTP_RESEND_COOLDOWN,
  });

  await redisClient.del(attemptsKey);

  try {
    await sendOTPEmail(normalizedEmail, otp);
  } catch (error) {
    await redisClient.del([otpKey, cooldownKey]);
    throw error;
  }

  return {
    applicationNumber,
    message: "Correction OTP has been sent to your registered email",
    expiresIn: OTP_EXPIRES_IN,
  };
};

const verifyCorrectionOTPService = async (
  applicationNumber: string,
  email: string,
  otp: string,
) => {
  const normalizedEmail = normalizeEmail(email);

  const application = await StudentApplication.findOne({
    applicationNumber,
    studentEmail: normalizedEmail,
    isDeleted: false,
  });

  if (!application) {
    throw new AppError(404, "Application not found");
  }

  if (application.status !== "CORRECTION_REQUIRED") {
    throw new AppError(400, "This application is not awaiting correction");
  }

  const applicationId = application._id.toString();

  const otpKey = getCorrectionOTPKey(applicationId);

  const attemptsKey = `${otpKey}:attempts`;

  const storedOTP = await redisClient.get(otpKey);

  if (!storedOTP) {
    throw new AppError(400, "OTP is invalid or expired");
  }

  const attempts = Number((await redisClient.get(attemptsKey)) || 0);

  if (attempts >= OTP_MAX_ATTEMPTS) {
    await redisClient.del([otpKey, attemptsKey]);

    throw new AppError(429, "Maximum OTP verification attempts exceeded");
  }

  if (hashOTP(otp) !== storedOTP) {
    await redisClient.set(attemptsKey, String(attempts + 1), {
      EX: OTP_EXPIRES_IN,
    });

    throw new AppError(400, "Incorrect OTP");
  }

  await redisClient.del([otpKey, attemptsKey]);

  await redisClient.set(getCorrectionVerifiedKey(applicationId), "true", {
    EX: VERIFIED_EMAIL_EXPIRES_IN,
  });

  return {
    applicationNumber,
    emailVerified: true,
    message: "Correction email verified successfully",
    application,
  };
};

const resubmitStudentApplicationService = async (
  applicationNumber: string,
  payload: Record<string, any>,
  files: {
    photograph?: Express.Multer.File[];
    documents?: Express.Multer.File[];
  },
) => {
  const application = await StudentApplication.findOne({
    applicationNumber,
    isDeleted: false,
  });

  if (!application) {
    throw new AppError(404, "Application not found");
  }

  if (application.status !== "CORRECTION_REQUIRED") {
    throw new AppError(400, "This application is not awaiting correction");
  }

  const applicationId = application._id.toString();

  const verifiedKey = getCorrectionVerifiedKey(applicationId);

  const isVerified = await redisClient.get(verifiedKey);

  if (!isVerified) {
    throw new AppError(
      403,
      "Please verify your registered email before resubmitting",
    );
  }

  const photographFile = files.photograph?.[0];

  const documentFiles = files.documents || [];

  const documentTypes: string[] = payload.documentTypes || [];

  if (documentFiles.length !== documentTypes.length) {
    throw new AppError(400, "Document types must match the uploaded documents");
  }

  if (new Set(documentTypes).size !== documentTypes.length) {
    throw new AppError(400, "Duplicate document types are not allowed");
  }

  const hasFieldCorrections = Object.keys(payload).some(
    (key) => key !== "documentTypes",
  );

  if (!hasFieldCorrections && !photographFile && documentFiles.length === 0) {
    throw new AppError(400, "Please provide at least one correction");
  }

  const admissionProgramme = await AdmissionProgramme.findById(
    application.admissionProgramme,
  );

  if (!admissionProgramme || admissionProgramme.isDeleted) {
    throw new AppError(404, "Admission programme not found");
  }

  const uploadedMedia: {
    publicId: string;
    resourceType: "image" | "raw" | "video";
  }[] = [];

  const oldMediaToDelete: {
    publicId: string;
    resourceType: "image" | "raw" | "video";
  }[] = [];

  try {
    // 1. Replace photograph only when a new one is supplied.
    if (photographFile) {
      const uploadedPhoto = await uploadMedia(photographFile, {
        folder: "educore/student-applications/photographs",
        resourceType: "image",
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
        maxFileSizeBytes: 5 * 1024 * 1024,
      });

      uploadedMedia.push({
        publicId: uploadedPhoto.publicId,
        resourceType: uploadedPhoto.resourceType,
      });

      if ((application as any).photo?.publicId) {
        oldMediaToDelete.push({
          publicId: (application as any).photo.publicId,
          resourceType: (application as any).photo.resourceType,
        });
      }

      (application as any).photo = {
        documentType: "PHOTOGRAPH",
        label: "Student Photograph",
        url: uploadedPhoto.url,
        publicId: uploadedPhoto.publicId,
        resourceType: "image",
        ...(uploadedPhoto.format !== undefined && {
          format: uploadedPhoto.format,
        }),
        ...(uploadedPhoto.bytes !== undefined && {
          bytes: uploadedPhoto.bytes,
        }),
      };
    }

    // 2. Upload replacement documents.
    const newDocuments: {
      documentType: string;
      label: string;
      url: string;
      publicId: string;
      resourceType: "raw" | "image";
      format?: string;
      bytes?: number;
    }[] = [];

    for (let i = 0; i < documentFiles.length; i++) {
      const file = documentFiles[i];
      const documentType = documentTypes[i];

      if (!file || !documentType) {
        throw new AppError(
          400,
          "Document types must match the uploaded documents",
        );
      }

      const requirement = admissionProgramme.requiredDocuments.find(
        (item) => item.documentType === documentType,
      );

      if (!requirement || documentType === "PHOTOGRAPH") {
        throw new AppError(400, `Document type ${documentType} is not allowed`);
      }

      if (
        requirement.allowedMimeTypes.length > 0 &&
        !requirement.allowedMimeTypes.includes(file.mimetype)
      ) {
        throw new AppError(400, `Invalid file type for ${requirement.label}`);
      }

      const maxSize = requirement.maxSizeInMB * 1024 * 1024;

      if (file.size > maxSize) {
        throw new AppError(
          400,
          `${requirement.label} exceeds the allowed file size`,
        );
      }

      const resourceType =
        file.mimetype === "application/pdf" ? "raw" : "image";

      const uploaded = await uploadMedia(file, {
        folder: "educore/student-applications/documents",
        resourceType,
        allowedMimeTypes: requirement.allowedMimeTypes,
        maxFileSizeBytes: maxSize,
      });

      uploadedMedia.push({
        publicId: uploaded.publicId,
        resourceType: uploaded.resourceType,
      });

      newDocuments.push({
        documentType,
        label: requirement.label,
        url: uploaded.url,
        publicId: uploaded.publicId,
        resourceType,
        ...(uploaded.format !== undefined && { format: uploaded.format }),
        ...(uploaded.bytes !== undefined && { bytes: uploaded.bytes }),
      });
    }

    // 3. Preserve unchanged documents and replace matching document types.
    const replacedTypes = new Set(documentTypes);

    const existingDocuments = application.documents.filter((document) => {
      if (!replacedTypes.has(document.documentType)) {
        return true;
      }

      if (document.publicId) {
        oldMediaToDelete.push({
          publicId: document.publicId,
          resourceType: document.resourceType,
        });
      }

      return false;
    });

    const mergedDocuments = [...existingDocuments, ...newDocuments];

    // 4. Check required documents against the merged application.
    if (!(application as any).photo?.url) {
      throw new AppError(400, "Student photograph is required");
    }

    for (const requirement of admissionProgramme.requiredDocuments) {
      if (requirement.documentType === "PHOTOGRAPH") {
        continue;
      }

      if (
        requirement.isRequired &&
        !mergedDocuments.some(
          (document) => document.documentType === requirement.documentType,
        )
      ) {
        throw new AppError(400, `${requirement.label} is required`);
      }
    }

    // 5. Update applicant fields.
    const protectedFields = new Set([
      "applicationNumber",
      "admissionProgramme",
      "email",
      "emailVerified",
      "documentTypes",
      "photograph", // Multer upload field; not a payload model property
      "photo",
      "documents",
      "status",
      "adminRemarks",
      "correctionMessage",
      "reviewedBy",
      "reviewedAt",
      "reviewHistory",
      "resubmissionCount",
      "lastResubmittedAt",
      "isDeleted",
    ]);

    for (const [key, value] of Object.entries(payload)) {
      if (!protectedFields.has(key)) {
        application.set(key, value);
      }
    }

    application.documents = mergedDocuments;
    application.status = "RESUBMITTED";
    application.resubmissionCount += 1;
    application.lastResubmittedAt = new Date();
    application.correctionMessage = "";

    await application.save();

    // 6. Delete replaced Cloudinary files only after successful DB save.
    await Promise.all(
      oldMediaToDelete.map((media) =>
        deleteMedia(media.publicId, media.resourceType).catch(() => undefined),
      ),
    );

    await redisClient.del(verifiedKey);

    return application;
  } catch (error) {
    // Roll back newly uploaded files if the operation fails.
    await Promise.all(
      uploadedMedia.map((media) =>
        deleteMedia(media.publicId, media.resourceType).catch(() => undefined),
      ),
    );

    throw error;
  }
};

const getStudentApplicationStatusService = async (studentId: string) => {
  console.log("Searching Student with ID:", studentId);

  const student = await Student.findOne({
    _id: studentId,
    status: "active",
    isDeleted: false,
  }).select("_id studentEmail");

  if (!student) {
    throw new AppError(404, "Student not found.");
  }

  const result = await StudentApplication.findOne({
    studentEmail: student.studentEmail,
    isDeleted: false,
  })
    .populate({
      path: "admissionProgramme",
      populate: {
        path: "academicProgramme",
        select: "name code level",
      },
    })
    .sort({ createdAt: -1 });

  return result;
};

export const StudentApplicationServices = {
  requestApplicationOTPService,
  verifyApplicationOTPService,
  findExistingStudentForApplicationService,
  createStudentApplicationService,
  getAllStudentApplicationsService,
  getSingleStudentApplicationService,
  reviewStudentApplicationService,
  requestCorrectionOTPService,
  verifyCorrectionOTPService,
  resubmitStudentApplicationService,
  getStudentApplicationStatusService,
};
