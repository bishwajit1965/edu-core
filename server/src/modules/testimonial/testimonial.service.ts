import { Types } from "mongoose";
import AppError from "../../errors/AppError.js";
import { Student } from "../students/students.model.js";
import { Subject } from "../subjects/subjects.model.js";
import { SubjectConfiguration } from "../subject-configurations/subject-configurations.model.js";
import { Testimonial } from "./testimonial.model.js";
import {
  TESTIMONIAL_STATUS,
  TESTIMONIAL_REVIEW_ACTION,
  TESTIMONIAL_SUBJECT_TYPE,
} from "./testimonial.constant.js";
import type { ITestimonial } from "./testimonial.interface.js";
import { USER_ROLE } from "../auth/auth.constant.js";

import { randomBytes, createHash } from "crypto";
import { InstitutionSettings } from "../institution-settings/institution-settings.model.js";
import { uploadMedia } from "../media/media.service.js";
import { generateTestimonialPdf } from "./testimonial.pdf.js";

// --------------------------------------------------
// Types
// --------------------------------------------------

interface ICreateTestimonialPayload {
  studentId: string;
  academicSession: string;
  purpose: string;
  testimonialContent: string;
  examination?: string;
  result?: string;
  leavingDate?: Date | null;
}

interface IUpdateTestimonialPayload {
  purpose?: string;
  testimonialContent?: string;
}

interface ITestimonialListQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  isPublished?: boolean;
}

interface IReviewPayload {
  remarks?: string;
}

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const validateUserId = (userId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError(401, "Invalid authenticated user.");
  }

  return new Types.ObjectId(userId);
};

const validateTestimonialId = (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid testimonial ID.");
  }
};

const getTestimonialOrThrow = async (id: string) => {
  validateTestimonialId(id);

  const testimonial = await Testimonial.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!testimonial) {
    throw new AppError(404, "Testimonial not found.");
  }

  return testimonial;
};

const appendReviewHistory = (
  testimonial: ITestimonial,
  action: string,
  performedBy: Types.ObjectId,
  remarks = "",
) => {
  testimonial.reviewHistory.push({
    action,
    performedBy,
    remarks,
    performedAt: new Date(),
  } as ITestimonial["reviewHistory"][number]);
};

const getSubjectType = (isElective: boolean, isFourthSubject: boolean) => {
  if (isFourthSubject) {
    return TESTIMONIAL_SUBJECT_TYPE.OPTIONAL;
  }

  if (isElective) {
    return TESTIMONIAL_SUBJECT_TYPE.ELECTIVE;
  }

  return TESTIMONIAL_SUBJECT_TYPE.COMPULSORY;
};

const getProgrammeConfiguration = (className: string) => {
  const mapping: Record<string, { programme: string; className: string }> = {
    Eleven: {
      programme: "HSC",
      className: "Class 11",
    },
    Twelve: {
      programme: "HSC",
      className: "Class 12",
    },
  };

  const result = mapping[className];

  if (!result) {
    throw new AppError(
      400,
      `No programme mapping configured for class: ${className}`,
    );
  }

  return result;
};

const generateTestimonialSecurityCode = () => {
  const securityCode = randomBytes(32).toString("hex");

  const securityCodeHash = createHash("sha256")
    .update(securityCode)
    .digest("hex");

  return { securityCode, securityCodeHash };
};

const generateTestimonialSerialNumber = (id: string) => {
  const year = new Date().getFullYear();

  return `TC-${year}-${id.slice(-8).toUpperCase()}`;
};

// --------------------------------------------------
// Create testimonial
// --------------------------------------------------

const createTestimonialService = async (
  payload: ICreateTestimonialPayload,
  userId: string,
) => {
  const createdBy = validateUserId(userId);

  const {
    studentId,
    academicSession,
    purpose,
    testimonialContent,
    examination,
    result,
    leavingDate,
  } = payload;

  const student = await Student.findOne({
    studentId: studentId.trim(),
    isDeleted: false,
  });

  if (!student) {
    throw new AppError(404, "Student not found.");
  }

  const academicRecord = student.academicHistory.find(
    (record) => record.academicSession === academicSession,
  );

  if (!academicRecord) {
    throw new AppError(
      404,
      "The selected academic session was not found for this student.",
    );
  }

  if (!academicRecord.subjects?.length) {
    throw new AppError(
      400,
      "No subject records found for the selected academic session.",
    );
  }

  const programmeInfo = getProgrammeConfiguration(academicRecord.className);

  const subjectConfiguration = await SubjectConfiguration.findOne({
    programme: programmeInfo.programme,
    academicSession: academicRecord.academicSession,
    className: programmeInfo.className,
    group: academicRecord.group || "",
    isDeleted: false,
  });

  if (!subjectConfiguration) {
    throw new AppError(
      404,
      "Subject configuration not found for the student's academic session, class and group.",
    );
  }

  const selectedSubjects = academicRecord.subjects;

  const configuredSubjectIds = new Set(
    subjectConfiguration.subjects.map((configuredSubject) =>
      configuredSubject.subject.toString(),
    ),
  );

  const invalidSubjects = selectedSubjects.filter(
    (selectedSubject) =>
      !configuredSubjectIds.has(selectedSubject.subject.toString()),
  );

  if (invalidSubjects.length) {
    throw new AppError(
      400,
      "One or more student-selected subjects are missing from the subject configuration.",
    );
  }

  const subjectIds = selectedSubjects.map(
    (selectedSubject) => selectedSubject.subject,
  );

  const subjectDocuments = await Subject.find({
    _id: { $in: subjectIds },
    isDeleted: false,
  }).lean();

  const subjectMap = new Map(
    subjectDocuments.map((subject) => [subject._id.toString(), subject]),
  );

  const subjects = selectedSubjects.flatMap((selectedSubject) => {
    const subjectId = selectedSubject.subject.toString();
    const subjectDocument = subjectMap.get(subjectId);

    if (!subjectDocument) {
      throw new AppError(
        404,
        `Subject Master record not found for subject ID: ${subjectId}`,
      );
    }

    if (String(subjectDocument.status).toUpperCase() !== "ACTIVE") {
      throw new AppError(400, `Subject ${subjectDocument.name} is not active.`);
    }

    const configuredSubject = subjectConfiguration.subjects.find(
      (item) => item.subject.toString() === subjectId,
    );

    if (!configuredSubject) {
      throw new AppError(
        400,
        `Subject ${subjectDocument.name} is not configured.`,
      );
    }

    if (!subjectDocument.papers?.length) {
      throw new AppError(
        400,
        `No paper information found for ${subjectDocument.name}.`,
      );
    }

    const subjectType = getSubjectType(
      selectedSubject.isElective,
      selectedSubject.isFourthSubject,
    );

    return subjectDocument.papers.map((paper) => {
      if (!paper.boardCode?.trim()) {
        throw new AppError(
          400,
          `Board code missing for ${subjectDocument.name} - ${paper.name}.`,
        );
      }

      return {
        subjectCode: paper.boardCode.trim(),
        subjectName: `${subjectDocument.name} - ${paper.name}`,
        subjectType,
      };
    });
  });

  const studentSnapshot = {
    name: student.name,

    photo: student.photo
      ? {
          url: student.photo.url,
          publicId: student.photo.publicId,
        }
      : null,

    dateOfBirth: student.dateOfBirth || null,
    gender: student.gender || "",
    studentEmail: student.studentEmail || "",
    birthRegistrationNumber: student.birthRegistrationNumber || "",
    fatherName: student.fatherName || "",
    fatherOccupation: student.fatherOccupation || "",
    motherName: student.motherName || "",
    motherOccupation: student.motherOccupation || "",
    studentId: student.studentId,
    roll: academicRecord.rollNumber || "",
    registrationNumber: student.boardRegistrationNumber || "",
    className: academicRecord.className,
    group: academicRecord.group || "",
    section: academicRecord.section || "",
    department: "",
    academicSession: academicRecord.academicSession,
    examination: examination || "",
    result: result || "",
    boardRollNumber: student.boardRollNumber || "",
    ...(student.registrationYear !== undefined
      ? { registrationYear: student.registrationYear }
      : {}),
    educationBoard: student.educationBoard || "",
    presentAddress: student.presentAddress || "",
    permanentAddress: student.permanentAddress || "",
    admissionDate: student.admissionDate || null,
    leavingDate: leavingDate || null,
  };

  const testimonial = await Testimonial.create({
    student: student._id,
    studentSnapshot,
    subjects,
    purpose,
    testimonialContent,
    status: TESTIMONIAL_STATUS.DRAFT,
    isPublished: false,
    reviewHistory: [],
    createdBy,
    updatedBy: createdBy,
  });

  return testimonial;
};

// --------------------------------------------------
// Get all testimonials
// --------------------------------------------------

const getAllTestimonialsService = async (query: ITestimonialListQuery) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    isDeleted: false,
  };

  if (query.status) {
    filter.status = query.status;
  }

  if (typeof query.isPublished === "boolean") {
    filter.isPublished = query.isPublished;
  }

  if (query.search?.trim()) {
    const searchRegex = new RegExp(
      query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );

    filter.$or = [
      { "studentSnapshot.name": searchRegex },
      { "studentSnapshot.studentId": searchRegex },
      { "studentSnapshot.roll": searchRegex },
      { serialNumber: searchRegex },
    ];
  }

  const [testimonials, total] = await Promise.all([
    Testimonial.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email"),

    Testimonial.countDocuments(filter),
  ]);

  return {
    testimonials,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// --------------------------------------------------
// Get single testimonial
// --------------------------------------------------

const getSingleTestimonialService = async (id: string) => {
  return getTestimonialOrThrow(id);
};

// --------------------------------------------------
// Update draft / returned testimonial
// --------------------------------------------------

const updateTestimonialService = async (
  id: string,
  payload: IUpdateTestimonialPayload,
  userId: string,
) => {
  const updatedBy = validateUserId(userId);
  const testimonial = await getTestimonialOrThrow(id);

  const editableStatuses = [
    TESTIMONIAL_STATUS.DRAFT,
    TESTIMONIAL_STATUS.RETURNED_FOR_CORRECTION,
  ];

  if (!editableStatuses.includes(testimonial.status as never)) {
    throw new AppError(
      400,
      "Only draft or returned testimonials can be edited.",
    );
  }

  if (payload.purpose !== undefined) {
    testimonial.purpose = payload.purpose;
  }

  if (payload.testimonialContent !== undefined) {
    testimonial.testimonialContent = payload.testimonialContent;
  }
  testimonial.updatedBy = updatedBy;

  await testimonial.save();

  return testimonial;
};

// --------------------------------------------------
// Submit for Principal review
// --------------------------------------------------

const submitTestimonialService = async (id: string, userId: string) => {
  const performedBy = validateUserId(userId);
  const testimonial = await getTestimonialOrThrow(id);

  const allowedStatuses = [
    TESTIMONIAL_STATUS.DRAFT,
    TESTIMONIAL_STATUS.RETURNED_FOR_CORRECTION,
  ];

  if (!allowedStatuses.includes(testimonial.status as never)) {
    throw new AppError(
      400,
      "Only draft or returned testimonials can be submitted.",
    );
  }

  testimonial.status = TESTIMONIAL_STATUS.PENDING_REVIEW;
  delete testimonial.approval;
  testimonial.updatedBy = performedBy;

  appendReviewHistory(
    testimonial,
    TESTIMONIAL_REVIEW_ACTION.SUBMITTED,
    performedBy,
  );

  await testimonial.save();

  return testimonial;
};

// --------------------------------------------------
// Approve testimonial
// --------------------------------------------------

const approveTestimonialService = async (
  id: string,
  payload: IReviewPayload,
  userId: string,
  userRole: string,
) => {
  const reviewedBy = validateUserId(userId);
  const testimonial = await getTestimonialOrThrow(id);

  if (testimonial.status !== TESTIMONIAL_STATUS.PENDING_REVIEW) {
    throw new AppError(400, "Only pending testimonials can be approved.");
  }

  if (
    userRole !== USER_ROLE.ADMIN &&
    testimonial.createdBy.toString() === userId
  ) {
    throw new AppError(
      403,
      "The creator cannot approve their own testimonial.",
    );
  }

  testimonial.status = TESTIMONIAL_STATUS.APPROVED;
  testimonial.approval = {
    reviewedBy,
    reviewedAt: new Date(),
    remarks: payload.remarks || "",
  };

  testimonial.updatedBy = reviewedBy;

  appendReviewHistory(
    testimonial,
    TESTIMONIAL_REVIEW_ACTION.APPROVED,
    reviewedBy,
    payload.remarks || "",
  );

  await testimonial.save();

  return testimonial;
};

// --------------------------------------------------
// Return for correction
// --------------------------------------------------

const returnTestimonialService = async (
  id: string,
  payload: IReviewPayload,
  userId: string,
) => {
  const reviewedBy = validateUserId(userId);
  const testimonial = await getTestimonialOrThrow(id);

  if (testimonial.status !== TESTIMONIAL_STATUS.PENDING_REVIEW) {
    throw new AppError(400, "Only pending testimonials can be returned.");
  }

  if (!payload.remarks?.trim()) {
    throw new AppError(
      400,
      "Remarks are required when returning a testimonial.",
    );
  }

  testimonial.status = TESTIMONIAL_STATUS.RETURNED_FOR_CORRECTION;
  testimonial.approval = {
    reviewedBy,
    reviewedAt: new Date(),
    remarks: payload.remarks.trim(),
  };

  testimonial.updatedBy = reviewedBy;

  appendReviewHistory(
    testimonial,
    TESTIMONIAL_REVIEW_ACTION.RETURNED,
    reviewedBy,
    payload.remarks.trim(),
  );

  await testimonial.save();

  return testimonial;
};

// --------------------------------------------------
// Reject testimonial
// --------------------------------------------------

const rejectTestimonialService = async (
  id: string,
  payload: IReviewPayload,
  userId: string,
) => {
  const reviewedBy = validateUserId(userId);
  const testimonial = await getTestimonialOrThrow(id);

  if (testimonial.status !== TESTIMONIAL_STATUS.PENDING_REVIEW) {
    throw new AppError(400, "Only pending testimonials can be rejected.");
  }

  if (!payload.remarks?.trim()) {
    throw new AppError(400, "A rejection reason is required.");
  }

  testimonial.status = TESTIMONIAL_STATUS.REJECTED;
  testimonial.approval = {
    reviewedBy,
    reviewedAt: new Date(),
    remarks: payload.remarks.trim(),
  };

  testimonial.updatedBy = reviewedBy;

  appendReviewHistory(
    testimonial,
    TESTIMONIAL_REVIEW_ACTION.REJECTED,
    reviewedBy,
    payload.remarks.trim(),
  );

  await testimonial.save();

  return testimonial;
};

// --------------------------------------------------
// Publish approved testimonial
// --------------------------------------------------

const publishTestimonialService = async (id: string, userId: string) => {
  const publishedBy = validateUserId(userId);
  const testimonial = await getTestimonialOrThrow(id);

  if (testimonial.status !== TESTIMONIAL_STATUS.APPROVED) {
    throw new AppError(400, "Only approved testimonials can be published.");
  }

  if (testimonial.isPublished) {
    throw new AppError(400, "This testimonial is already published.");
  }

  testimonial.isPublished = true;
  testimonial.publishedAt = new Date();
  testimonial.publishedBy = publishedBy;
  testimonial.updatedBy = publishedBy;

  await testimonial.save();

  return testimonial;
};

// --------------------------------------------------
// Unpublish testimonial
// --------------------------------------------------

const unpublishTestimonialService = async (id: string, userId: string) => {
  const unpublishedBy = validateUserId(userId);
  const testimonial = await getTestimonialOrThrow(id);

  if (testimonial.status !== TESTIMONIAL_STATUS.APPROVED) {
    throw new AppError(400, "Only approved testimonials can be unpublished.");
  }

  if (!testimonial.isPublished) {
    throw new AppError(400, "This testimonial is not currently published.");
  }

  testimonial.isPublished = false;
  testimonial.updatedBy = unpublishedBy;

  await testimonial.save();

  return testimonial;
};

// --------------------------------------------------
// Cancel testimonial before approval
// --------------------------------------------------

const cancelTestimonialService = async (
  id: string,
  reason: string,
  userId: string,
) => {
  const cancelledBy = validateUserId(userId);
  const testimonial = await getTestimonialOrThrow(id);

  const cancellableStatuses = [
    TESTIMONIAL_STATUS.DRAFT,
    TESTIMONIAL_STATUS.PENDING_REVIEW,
    TESTIMONIAL_STATUS.RETURNED_FOR_CORRECTION,
  ];

  if (!cancellableStatuses.includes(testimonial.status as never)) {
    throw new AppError(
      400,
      "This testimonial cannot be cancelled. Use revocation for an approved testimonial.",
    );
  }

  if (!reason?.trim()) {
    throw new AppError(400, "A cancellation reason is required.");
  }

  testimonial.status = TESTIMONIAL_STATUS.CANCELLED;
  testimonial.cancelledAt = new Date();
  testimonial.cancelledBy = cancelledBy;
  testimonial.cancellationReason = reason.trim();
  testimonial.isPublished = false;
  testimonial.updatedBy = cancelledBy;

  appendReviewHistory(testimonial, "CANCELLED", cancelledBy, reason.trim());

  await testimonial.save();

  return testimonial;
};

// --------------------------------------------------
// Revoke approved testimonial
// --------------------------------------------------

const revokeTestimonialService = async (
  id: string,
  reason: string,
  userId: string,
) => {
  const revokedBy = validateUserId(userId);
  const testimonial = await getTestimonialOrThrow(id);

  if (testimonial.status !== TESTIMONIAL_STATUS.APPROVED) {
    throw new AppError(400, "Only an approved testimonial can be revoked.");
  }

  if (!reason?.trim()) {
    throw new AppError(400, "A revocation reason is required.");
  }

  testimonial.status = TESTIMONIAL_STATUS.REVOKED;
  testimonial.isPublished = false;
  testimonial.updatedBy = revokedBy;

  appendReviewHistory(
    testimonial,
    TESTIMONIAL_REVIEW_ACTION.REVOKED,
    revokedBy,
    reason.trim(),
  );

  await testimonial.save();

  return testimonial;
};

// --------------------------------------------------
// SOFT DELETE draft testimonial
// --------------------------------------------------

const deleteTestimonialService = async (id: string, userId: string) => {
  const deletedBy = validateUserId(userId);
  const testimonial = await getTestimonialOrThrow(id);

  if (testimonial.status !== TESTIMONIAL_STATUS.DRAFT) {
    throw new AppError(400, "Only draft testimonials can be deleted.");
  }

  testimonial.isDeleted = true;
  testimonial.updatedBy = deletedBy;

  await testimonial.save();

  return testimonial;
};

// --------------------------------------------------
// Issue official testimonial PDF
// --------------------------------------------------

const issueTestimonialPdfService = async (id: string, userId: string) => {
  const issuedBy = validateUserId(userId);

  // Check testimonial
  const testimonial = await getTestimonialOrThrow(id);

  if (testimonial.status !== TESTIMONIAL_STATUS.APPROVED) {
    throw new AppError(400, "Only approved testimonials can be issued.");
  }

  if (!testimonial.isPublished) {
    throw new AppError(400, "Publish the testimonial before issuing its PDF.");
  }

  // Reuse previously issued PDF
  if (testimonial.issuedDocument?.url) {
    return {
      url: testimonial.issuedDocument.url,
      serialNumber: testimonial.serialNumber,
      issuedAt: testimonial.issuedDocument.issuedAt,
      alreadyIssued: true,
    };
  }

  // Generate serial and security code
  const serialNumber =
    testimonial.serialNumber || generateTestimonialSerialNumber(id);

  const { securityCode, securityCodeHash } = generateTestimonialSecurityCode();

  /*
   * Atomically reserve issuance.
   *
   * This prevents two simultaneous Print requests from
   * generating two official PDFs for the same testimonial.
   */
  // const reservedTestimonial = await Testimonial.findOneAndUpdate(
  //   {
  //     _id: id,
  //     isDeleted: false,
  //     status: TESTIMONIAL_STATUS.APPROVED,
  //     isPublished: true,
  //     "issuedDocument.url": { $exists: false },
  //     $or: [
  //       { "issuedDocument.url": { $exists: false } },
  //       { "issuedDocument.url": null },
  //       // { securityCodeHash: null },
  //       // { securityCodeHash: { $exists: false } },
  //     ],
  //   },
  //   {
  //     $set: {
  //       serialNumber,
  //       securityCodeHash,
  //     },
  //   },
  //   {
  //     new: true,
  //   },
  // );

  const reservedTestimonial = await Testimonial.findOneAndUpdate(
    {
      _id: id,
      isDeleted: false,
      status: TESTIMONIAL_STATUS.APPROVED,
      isPublished: true,

      $and: [
        {
          $or: [
            { "issuedDocument.url": { $exists: false } },
            { "issuedDocument.url": null },
          ],
        },
        {
          $or: [
            { securityCodeHash: null },
            { securityCodeHash: { $exists: false } },
          ],
        },
      ],
    },
    {
      $set: {
        serialNumber,
        securityCodeHash,
      },
    },
    {
      new: true,
    },
  );

  if (!reservedTestimonial) {
    // Another request may have completed issuance.
    const latestTestimonial = await Testimonial.findById(id);

    if (latestTestimonial?.issuedDocument?.url) {
      return {
        url: latestTestimonial.issuedDocument.url,
        serialNumber: latestTestimonial.serialNumber,
        issuedAt: latestTestimonial.issuedDocument.issuedAt,
        alreadyIssued: true,
      };
    }

    throw new AppError(
      409,
      "Testimonial PDF issuance is already in progress. Please try again shortly.",
    );
  }

  try {
    // Institution settings
    const settings = await InstitutionSettings.findOne().lean();

    if (!settings) {
      throw new AppError(404, "Institution settings not found.");
    }

    const principal = settings.leadershipMessages?.leaders?.find(
      (leader) => leader.role === "PRINCIPAL" && leader.isActive,
    );

    if (!principal?.name) {
      throw new AppError(
        404,
        "Active Principal information not found in institution settings.",
      );
    }

    const institution = {
      name: settings.institution.name,
      address: settings.institution.address,
      phone: settings.institution.phone || "",
      email: settings.institution.email || "",
      website: settings.institution.website || "",
      logo: settings.branding.logo || "",
    };

    // Public verification URL.
    // Configure this environment variable with your public verification page URL.
    const verificationBaseUrl =
      process.env.TESTIMONIAL_VERIFICATION_BASE_URL ||
      "http://localhost:5173/verify-testimonial";

    if (!verificationBaseUrl) {
      throw new AppError(
        500,
        "TESTIMONIAL_VERIFICATION_BASE_URL is not configured.",
      );
    }

    const verificationUrl = new URL(verificationBaseUrl);

    verificationUrl.searchParams.set("serial", serialNumber);
    verificationUrl.searchParams.set("code", securityCode);

    // Prepare PDF data
    const pdfBuffer = await generateTestimonialPdf({
      serialNumber,
      testimonialContent: reservedTestimonial.testimonialContent,

      studentSnapshot: {
        name: reservedTestimonial.studentSnapshot.name,
        photo: reservedTestimonial.studentSnapshot.photo?.url ?? "",
        fatherName: reservedTestimonial.studentSnapshot.fatherName ?? "",
        motherName: reservedTestimonial.studentSnapshot.motherName ?? "",
        studentId: reservedTestimonial.studentSnapshot.studentId ?? "",
        roll: reservedTestimonial.studentSnapshot.roll ?? "",
        registrationNumber:
          reservedTestimonial.studentSnapshot.registrationNumber ?? "",
        className: reservedTestimonial.studentSnapshot.className ?? "",
        group: reservedTestimonial.studentSnapshot.group ?? "",
        academicSession: reservedTestimonial.studentSnapshot.academicSession,
        examination: reservedTestimonial.studentSnapshot.examination ?? "",
        result: reservedTestimonial.studentSnapshot.result ?? "",
        educationBoard:
          reservedTestimonial.studentSnapshot.educationBoard ?? "",
        presentAddress:
          reservedTestimonial.studentSnapshot.presentAddress ?? "",
        permanentAddress:
          reservedTestimonial.studentSnapshot.permanentAddress ?? "",
        leavingDate: reservedTestimonial.studentSnapshot.leavingDate
          ? new Date(
              reservedTestimonial.studentSnapshot.leavingDate,
            ).toLocaleDateString("en-GB")
          : "",
      },

      subjects: reservedTestimonial.subjects.map((subject) => ({
        subjectCode: subject.subjectCode || "",
        subjectName: subject.subjectName || "",
        subjectType: subject.subjectType || "",
      })),

      institution,
      principalName: principal.name,
      verificationUrl: verificationUrl.toString(),
    });

    // Upload generated PDF using your existing media service.
    const uploadedPdf = await uploadMedia(
      {
        fieldname: "file",
        originalname: `${serialNumber}.pdf`,
        encoding: "7bit",
        mimetype: "application/pdf",
        buffer: pdfBuffer,
        size: pdfBuffer.length,
        destination: "",
        filename: `${serialNumber}.pdf`,
        path: "",
        stream: undefined as never,
      } as Express.Multer.File,
      {
        folder: "educore/testimonials",
        resourceType: "raw",
        allowedMimeTypes: ["application/pdf"],
        maxFileSizeBytes: 10 * 1024 * 1024,
      },
    );

    // Save permanent issuance metadata.
    reservedTestimonial.issuedDocument = {
      url: uploadedPdf.url,
      publicId: uploadedPdf.publicId,
      resourceType: "raw",
      format: "pdf",
      size: uploadedPdf.bytes ?? null,
      issuedAt: new Date(),
      issuedBy,
    };

    reservedTestimonial.updatedBy = issuedBy;

    await reservedTestimonial.save();

    return {
      url: uploadedPdf.url,
      serialNumber,
      issuedAt: reservedTestimonial.issuedDocument!.issuedAt,
      alreadyIssued: false,
    };
  } catch (error) {
    // Release the reservation if generation or upload fails.

    await Testimonial.updateOne(
      {
        _id: id,
        securityCodeHash,
        $or: [
          { "issuedDocument.url": { $exists: false } },
          { "issuedDocument.url": null },
        ],
      },
      {
        $unset: {
          securityCodeHash: 1,
        },
      },
    );

    throw error;
  }
};

// --------------------------------------------------
// Exports
// --------------------------------------------------

export const TestimonialServices = {
  createTestimonialService,
  getAllTestimonialsService,
  getSingleTestimonialService,
  updateTestimonialService,
  submitTestimonialService,
  approveTestimonialService,
  returnTestimonialService,
  rejectTestimonialService,
  publishTestimonialService,
  unpublishTestimonialService,
  cancelTestimonialService,
  revokeTestimonialService,
  deleteTestimonialService,
  issueTestimonialPdfService,
};
