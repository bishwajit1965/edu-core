import PDFDocument from "pdfkit";
import QRCode from "qrcode";

export interface TestimonialPdfData {
  serialNumber: string;
  testimonialContent: string;

  studentSnapshot: {
    name: string;
    photo?: string;
    gender?: string;
    fatherName: string;
    motherName: string;
    studentId: string;
    roll: string;
    registrationNumber: string;
    className: string;
    group?: string;
    academicSession: string;
    examination: string;
    result: string;
    educationBoard: string;
    presentAddress: string;
    permanentAddress: string;
    leavingDate?: string;
  };

  subjects: {
    subjectCode: string;
    subjectName: string;
    subjectType?: string;
  }[];

  institution: {
    name: string;
    address: string;
    phone?: string;
    email?: string;
    website?: string;
    logo?: string;
  };

  principalName: string;
  verificationUrl: string;
}

const NAVY = "#17324d";
const GOLD = "#b08a45";
const TEXT = "#263746";
const MUTED = "#687985";
const LIGHT = "#f3f6f8";
const WHITE = "#ffffff";
const BORDER = "#dce3e8";

const getImageBuffer = async (url?: string): Promise<Buffer | null> => {
  if (!url) return null;

  try {
    const response = await fetch(url);

    if (!response.ok) return null;

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.startsWith("image/")) return null;

    return Buffer.from(await response.arrayBuffer());
  } catch {
    return null;
  }
};

/**
 * Draws small native vector icons for institutional contact details.
 * No external icon package or font is required.
 */
const drawContactIcon = (
  doc: PDFKit.PDFDocument,
  type: "phone" | "email" | "website",
  x: number,
  y: number,
  size = 9,
) => {
  const centerY = y + size / 2;

  doc.save();
  doc.lineWidth(0.85).strokeColor(NAVY).lineCap("round").lineJoin("round");

  if (type === "phone") {
    // Handset icon
    doc
      .moveTo(x + size * 0.22, y + size * 0.12)
      .lineTo(x + size * 0.1, y + size * 0.25)
      .bezierCurveTo(
        x + size * 0.05,
        y + size * 0.33,
        x + size * 0.3,
        y + size * 0.72,
        x + size * 0.69,
        y + size * 0.88,
      )
      .lineTo(x + size * 0.83, y + size * 0.72)
      .lineTo(x + size * 0.62, y + size * 0.54)
      .lineTo(x + size * 0.47, y + size * 0.66)
      .bezierCurveTo(
        x + size * 0.34,
        y + size * 0.59,
        x + size * 0.27,
        y + size * 0.48,
        x + size * 0.21,
        y + size * 0.35,
      )
      .lineTo(x + size * 0.34, y + size * 0.22)
      .closePath()
      .stroke();
  }

  if (type === "email") {
    // Envelope icon
    const boxX = x + size * 0.06;
    const boxY = y + size * 0.19;
    const boxWidth = size * 0.88;
    const boxHeight = size * 0.62;

    doc.roundedRect(boxX, boxY, boxWidth, boxHeight, 1).stroke();

    doc
      .moveTo(boxX + 0.5, boxY + 1)
      .lineTo(x + size / 2, centerY + size * 0.1)
      .lineTo(boxX + boxWidth - 0.5, boxY + 1)
      .stroke();
  }

  if (type === "website") {
    // Globe icon
    doc.circle(x + size / 2, centerY, size * 0.43).stroke();

    doc.ellipse(x + size / 2, centerY, size * 0.19, size * 0.43).stroke();

    doc
      .moveTo(x + size * 0.08, centerY)
      .lineTo(x + size * 0.92, centerY)
      .stroke();

    doc
      .moveTo(x + size * 0.17, y + size * 0.31)
      .lineTo(x + size * 0.83, y + size * 0.31)
      .stroke();

    doc
      .moveTo(x + size * 0.17, y + size * 0.69)
      .lineTo(x + size * 0.83, y + size * 0.69)
      .stroke();
  }

  doc.restore();
};

/**
 * Draws a dynamically centered contact row.
 * Missing phone, email, or website values are automatically omitted.
 */
const drawInstitutionContactRow = (
  doc: PDFKit.PDFDocument,
  institution: TestimonialPdfData["institution"],
  x: number,
  y: number,
  width: number,
) => {
  const contacts: {
    type: "phone" | "email" | "website";
    value: string;
  }[] = [];

  if (institution.phone?.trim()) {
    contacts.push({
      type: "phone",
      value: institution.phone.trim(),
    });
  }

  if (institution.email?.trim()) {
    contacts.push({
      type: "email",
      value: institution.email.trim(),
    });
  }

  if (institution.website?.trim()) {
    contacts.push({
      type: "website",
      value: institution.website.trim(),
    });
  }

  if (contacts.length === 0) return;

  const iconSize = 9;
  const iconTextGap = 3;
  const itemGap = 15;

  let fontSize = 7.5;

  // Reduce font size if all contact details do not fit in one row.
  const calculateTotalWidth = (currentFontSize: number) => {
    doc.font("Helvetica").fontSize(currentFontSize);

    return (
      contacts.reduce((total, contact) => {
        return (
          total + iconSize + iconTextGap + doc.widthOfString(contact.value)
        );
      }, 0) +
      itemGap * (contacts.length - 1)
    );
  };

  while (fontSize > 5.5 && calculateTotalWidth(fontSize) > width) {
    fontSize -= 0.25;
  }

  doc.font("Helvetica").fontSize(fontSize);

  const totalWidth = calculateTotalWidth(fontSize);
  let currentX = x + (width - totalWidth) / 2;

  contacts.forEach((contact) => {
    drawContactIcon(doc, contact.type, currentX, y + 0.5, iconSize);

    const textX = currentX + iconSize + iconTextGap;
    const textWidth = doc.widthOfString(contact.value);

    doc
      .font("Helvetica")
      .fontSize(fontSize)
      .fillColor(MUTED)
      .text(contact.value, textX, y + 1, {
        lineBreak: false,
      });

    currentX += iconSize + iconTextGap + textWidth + itemGap;
  });
};

/**
 * Returns gender-specific pronouns.
 * Unknown gender uses neutral wording.
 */
const getGenderTerms = (gender?: string) => {
  const normalized = gender?.trim().toLowerCase();

  if (normalized === "female") {
    return {
      child: "daughter",
      subject: "She",
      subjectLower: "she",
      object: "her",
      possessive: "her",
    };
  }

  if (normalized === "male") {
    return {
      child: "son",
      subject: "He",
      subjectLower: "he",
      object: "him",
      possessive: "his",
    };
  }

  return {
    child: "child",
    subject: "The student",
    subjectLower: "the student",
    object: "the student",
    possessive: "their",
  };
};

/**
 * Builds the default testimonial content.
 */
const buildDefaultTestimonialContent = (data: TestimonialPdfData): string => {
  const student = data.studentSnapshot;
  const terms = getGenderTerms(student.gender);

  const groupText = student.group ? ` under the ${student.group} group` : "";

  const leavingText = student.leavingDate
    ? ` The student's period of study at this institution continued until ${student.leavingDate}.`
    : "";

  return [
    `This is to certify that ${student.name}, ${terms.child} of ${student.fatherName} and ${student.motherName}, was a bona fide student of ${data.institution.name}. ${terms.subject} studied in Class ${student.className}${groupText} during the academic session ${student.academicSession}.`,

    `${terms.subject} appeared at the ${student.examination} examination and successfully obtained ${student.result}. During the period of study, the student demonstrated sincerity, diligence, discipline, and a keen interest in academic pursuits.`,

    `To the best of my knowledge, the student's conduct and character were satisfactory. The student maintained cordial relationships with teachers and fellow students and showed respect for the rules and regulations of the institution.${leavingText}`,

    `I wish ${terms.object} every success in future academic, professional, and personal endeavors.`,
  ].join("\n\n");
};

/**
 * Resolves gender placeholders in custom testimonial content.
 */
const resolveGenderPlaceholders = (
  content: string,
  gender?: string,
): string => {
  const normalized = gender?.trim().toLowerCase();

  if (normalized === "female") {
    return content
      .replace(/\bson\/daughter\b/gi, "daughter")
      .replace(/\bhe\/she\b/gi, "she")
      .replace(/\bhis\/her\b/gi, "her")
      .replace(/\bhim\/her\b/gi, "her");
  }

  if (normalized === "male") {
    return content
      .replace(/\bson\/daughter\b/gi, "son")
      .replace(/\bhe\/she\b/gi, "he")
      .replace(/\bhis\/her\b/gi, "his")
      .replace(/\bhim\/her\b/gi, "him");
  }

  return content
    .replace(/\bson\/daughter\b/gi, "child")
    .replace(/\bhe\/she\b/gi, "the student")
    .replace(/\bhis\/her\b/gi, "their")
    .replace(/\bhim\/her\b/gi, "the student");
};

/**
 * Removes Markdown bold markers.
 */
const cleanTestimonialContent = (content: string): string => {
  return content.replace(/\*\*(.*?)\*\*/g, "$1").trim();
};

/**
 * Decorative certificate corner ornaments.
 */
const drawCornerOrnaments = (
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  const inset = 3;
  const length = 19;

  const corners = [
    { x: x + inset, y: y + inset, dx: 1, dy: 1 },
    {
      x: x + width - inset,
      y: y + inset,
      dx: -1,
      dy: 1,
    },
    {
      x: x + inset,
      y: y + height - inset,
      dx: 1,
      dy: -1,
    },
    {
      x: x + width - inset,
      y: y + height - inset,
      dx: -1,
      dy: -1,
    },
  ];

  corners.forEach(({ x: cx, y: cy, dx, dy }) => {
    doc
      .lineWidth(1.2)
      .strokeColor(GOLD)
      .moveTo(cx, cy + dy * length)
      .lineTo(cx, cy)
      .lineTo(cx + dx * length, cy)
      .stroke();

    doc.fillColor(GOLD).circle(cx, cy, 2).fill();
  });
};

/**
 * Converts database subject types into certificate labels.
 */
const getSubjectTypeLabel = (subjectType?: string): string => {
  const normalized = subjectType?.trim().toUpperCase();

  switch (normalized) {
    case "OPTIONAL":
      return "FOURTH SUBJECT";

    case "ELECTIVE":
      return "ELECTIVE";

    case "COMPULSORY":
      return "COMPULSORY";

    default:
      return normalized || "N/A";
  }
};

/**
 * Draws one subject table with adaptive row heights.
 */
const drawSubjectTable = (
  doc: PDFKit.PDFDocument,
  subjects: TestimonialPdfData["subjects"],
  x: number,
  y: number,
  width: number,
  rowHeights: number[],
  subjectFontSize: number,
  singleLineFallback = false,
) => {
  const headerHeight = 14;
  const codeWidth = 42;
  const typeWidth = 76;
  const subjectWidth = width - codeWidth - typeWidth;
  const subjectTextWidth = subjectWidth - 8;

  doc.rect(x, y, width, headerHeight).fill(NAVY);

  doc
    .font("Helvetica-Bold")
    .fontSize(6.8)
    .fillColor(WHITE)
    .text("CODE", x + 4, y + 3.5, {
      width: codeWidth - 5,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(6.8)
    .fillColor(WHITE)
    .text("SUBJECT", x + codeWidth + 4, y + 3.5, {
      width: subjectTextWidth,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(6.2)
    .fillColor(WHITE)
    .text("TYPE", x + codeWidth + subjectWidth, y + 3.5, {
      width: typeWidth - 4,
    });

  let rowY = y + headerHeight;

  subjects.forEach((subject, index) => {
    const rowHeight = rowHeights[index] || 15;

    doc
      .rect(x, rowY, width, rowHeight)
      .fill(index % 2 === 0 ? "#f0f4f7" : WHITE);

    // Subject code
    doc
      .font("Helvetica")
      .fontSize(6.5)
      .fillColor(TEXT)
      .text(subject.subjectCode || "N/A", x + 4, rowY + 2, {
        width: codeWidth - 7,
        height: Math.max(1, rowHeight - 4),
        ellipsis: true,
      });

    // Subject name
    const subjectName = subject.subjectName || "N/A";

    doc.font("Helvetica").fontSize(subjectFontSize);

    const subjectTextHeight = singleLineFallback
      ? subjectFontSize + 2
      : doc.heightOfString(subjectName, {
          width: subjectTextWidth,
          lineGap: 0,
        });

    const subjectTextY =
      rowY + Math.max(2, (rowHeight - subjectTextHeight) / 2);

    doc
      .font("Helvetica")
      .fontSize(subjectFontSize)
      .fillColor(TEXT)
      .text(subjectName, x + codeWidth + 4, subjectTextY, {
        width: subjectTextWidth,
        lineGap: 0,
        ...(singleLineFallback
          ? {
              height: subjectFontSize + 3,
              ellipsis: true,
            }
          : {}),
      });

    // Subject classification
    doc
      .font("Helvetica-Bold")
      .fontSize(6.2)
      .fillColor(
        subject.subjectType?.toUpperCase() === "OPTIONAL" ? GOLD : MUTED,
      )
      .text(
        getSubjectTypeLabel(subject.subjectType),
        x + codeWidth + subjectWidth,
        rowY + 2,
        {
          width: typeWidth - 4,
          height: Math.max(1, rowHeight - 4),
          ellipsis: true,
        },
      );

    doc
      .lineWidth(0.25)
      .strokeColor(BORDER)
      .moveTo(x, rowY + rowHeight)
      .lineTo(x + width, rowY + rowHeight)
      .stroke();

    rowY += rowHeight;
  });

  const totalHeight =
    headerHeight +
    rowHeights
      .slice(0, subjects.length)
      .reduce((sum, height) => sum + height, 0);

  doc
    .lineWidth(0.4)
    .strokeColor(BORDER)
    .rect(x, y, width, totalHeight)
    .stroke();
};

export const generateTestimonialPdf = async (
  data: TestimonialPdfData,
): Promise<Buffer> => {
  const doc = new PDFDocument({
    size: "A4",
    layout: "landscape",
    margins: {
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    },
    bufferPages: true,
  });

  const chunks: Buffer[] = [];

  const pdfPromise = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;

  const [logoBuffer, photoBuffer, qrBuffer] = await Promise.all([
    getImageBuffer(data.institution.logo),
    getImageBuffer(data.studentSnapshot.photo),
    QRCode.toBuffer(data.verificationUrl, {
      width: 240,
      margin: 1,
      errorCorrectionLevel: "H",
    }),
  ]);

  // --------------------------------------------------
  // PAGE BACKGROUND AND BORDER
  // --------------------------------------------------

  doc.rect(0, 0, pageWidth, pageHeight).fill(WHITE);

  const borderX = 18;
  const borderY = 16;
  const borderWidth = pageWidth - 36;
  const borderHeight = pageHeight - 32;

  doc
    .lineWidth(2.5)
    .strokeColor(NAVY)
    .rect(borderX, borderY, borderWidth, borderHeight)
    .stroke();

  doc
    .lineWidth(0.8)
    .strokeColor(GOLD)
    .rect(borderX + 7, borderY + 7, borderWidth - 14, borderHeight - 14)
    .stroke();

  drawCornerOrnaments(
    doc,
    borderX + 12,
    borderY + 12,
    borderWidth - 24,
    borderHeight - 24,
  );

  const left = 48;
  const right = pageWidth - 48;
  const contentWidth = right - left;

  // --------------------------------------------------
  // INSTITUTIONAL WATERMARK
  // --------------------------------------------------

  if (logoBuffer) {
    doc.save();
    doc.opacity(0.055);

    doc.image(logoBuffer, pageWidth / 2 - 125, pageHeight / 2 - 125, {
      fit: [250, 250],
      align: "center",
      valign: "center",
    });

    doc.restore();
  }

  // --------------------------------------------------
  // HEADER
  // --------------------------------------------------

  const headerY = 32;

  if (logoBuffer) {
    doc.image(logoBuffer, left, headerY, {
      fit: [58, 58],
      align: "center",
      valign: "center",
    });
  }

  doc.image(qrBuffer, right - 58, headerY, {
    fit: [58, 58],
  });

  const institutionX = left + 65;
  const institutionWidth = contentWidth - 130;

  doc
    .font("Helvetica-Bold")
    .fontSize(19)
    .fillColor(NAVY)
    .text(data.institution.name.toUpperCase(), institutionX, 35, {
      width: institutionWidth,
      align: "center",
      ellipsis: true,
    });

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(TEXT)
    .text(data.institution.address || "", institutionX, 60, {
      width: institutionWidth,
      align: "center",
      ellipsis: true,
    });

  // Contact details with individual vector icons.
  drawInstitutionContactRow(
    doc,
    data.institution,
    institutionX,
    75,
    institutionWidth,
  );

  const dividerY = 98;

  doc
    .lineWidth(1.2)
    .strokeColor(GOLD)
    .moveTo(left, dividerY)
    .lineTo(right, dividerY)
    .stroke();

  // --------------------------------------------------
  // DOCUMENT TITLE
  // --------------------------------------------------

  doc
    .font("Helvetica-Bold")
    .fontSize(20)
    .fillColor(NAVY)
    .text("TESTIMONIAL", left, 105, {
      width: contentWidth,
      align: "center",
      characterSpacing: 2,
    });

  doc
    .font("Times-Italic")
    .fontSize(14)
    .fillColor(GOLD)
    .text("To Whom It May Concern", left, 130, {
      width: contentWidth,
      align: "center",
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(NAVY)
    .text(`SERIAL NO: ${data.serialNumber}`, right - 190, 122, {
      width: 190,
      align: "right",
    });

  // --------------------------------------------------
  // STUDENT PARTICULARS
  // --------------------------------------------------

  const detailsY = 166;
  const detailsHeight = 96;
  const photoWidth = 54;
  const photoHeight = 62;

  doc.roundedRect(left, detailsY, contentWidth, detailsHeight, 4).fill(LIGHT);

  const photoX = right - photoWidth - 7;
  const photoY = detailsY + (detailsHeight - photoHeight) / 2;

  doc
    .lineWidth(1)
    .strokeColor(GOLD)
    .rect(photoX, photoY, photoWidth, photoHeight)
    .stroke();

  if (photoBuffer) {
    doc.save();

    doc.image(photoBuffer, photoX + 2, photoY + 2, {
      fit: [photoWidth - 4, photoHeight - 4],
      align: "center",
      valign: "center",
    });

    doc.restore();
  } else {
    doc
      .font("Helvetica")
      .fontSize(6)
      .fillColor(MUTED)
      .text("PHOTO", photoX, photoY + 32, {
        width: photoWidth,
        align: "center",
      });
  }

  const details: [string, string][] = [
    ["STUDENT NAME", data.studentSnapshot.name],
    ["FATHER'S NAME", data.studentSnapshot.fatherName],
    ["MOTHER'S NAME", data.studentSnapshot.motherName],
    ["STUDENT ID", data.studentSnapshot.studentId],
    ["ROLL", data.studentSnapshot.roll],
    ["REGISTRATION NO.", data.studentSnapshot.registrationNumber],
    ["CLASS", data.studentSnapshot.className],
    ["GROUP", data.studentSnapshot.group || "N/A"],
    ["ACADEMIC SESSION", data.studentSnapshot.academicSession],
    ["EXAMINATION", data.studentSnapshot.examination],
    ["RESULT", data.studentSnapshot.result],
    ["EDUCATION BOARD", data.studentSnapshot.educationBoard || "N/A"],
    ["LEAVING DATE", data.studentSnapshot.leavingDate || "N/A"],
    ["PRESENT ADDRESS", data.studentSnapshot.presentAddress || "N/A"],
    ["PERMANENT ADDRESS", data.studentSnapshot.permanentAddress || "N/A"],
  ];

  const detailsWidth = contentWidth - photoWidth - 27;
  const columns = 4;
  const rows = Math.ceil(details.length / columns);
  const cellWidth = detailsWidth / columns;
  const cellHeight = (detailsHeight - 14) / rows;

  details.forEach(([label, value], index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);

    const cellX = left + 10 + column * cellWidth;
    const cellY = detailsY + 7 + row * cellHeight;

    doc
      .font("Helvetica")
      .fontSize(5.8)
      .fillColor(MUTED)
      .text(label, cellX, cellY, {
        width: cellWidth - 10,
        ellipsis: true,
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(7.1)
      .fillColor(TEXT)
      .text(value || "N/A", cellX, cellY + 8, {
        width: cellWidth - 10,
        ellipsis: true,
      });
  });

  // --------------------------------------------------
  // TESTIMONIAL BODY
  // --------------------------------------------------

  const bodyY = 272;
  const bodyWidth = contentWidth - 28;
  const bodyMaxHeight = 75;

  let testimonialContent = data.testimonialContent?.trim()
    ? data.testimonialContent
    : buildDefaultTestimonialContent(data);

  testimonialContent = resolveGenderPlaceholders(
    testimonialContent,
    data.studentSnapshot.gender,
  );

  testimonialContent = cleanTestimonialContent(testimonialContent);

  const bodyLineGap = 3;

  const bodyOptions = {
    width: bodyWidth,
    align: "justify" as const,
    lineGap: bodyLineGap,
  };

  let bodyFontSize = 13;
  const minimumFontSize = 10;
  let fits = false;

  doc.font("Times-Italic");

  while (bodyFontSize >= minimumFontSize) {
    doc.fontSize(bodyFontSize);

    const measuredBodyHeight = doc.heightOfString(
      testimonialContent,
      bodyOptions,
    );

    if (measuredBodyHeight <= bodyMaxHeight) {
      fits = true;
      break;
    }

    bodyFontSize = Math.round((bodyFontSize - 0.25) * 100) / 100;
  }

  if (!fits) {
    throw new Error(
      "The testimonial content exceeds the available certificate space. Please review the content.",
    );
  }

  doc
    .font("Times-Italic")
    .fontSize(bodyFontSize)
    .fillColor(TEXT)
    .text(testimonialContent, left + 14, bodyY, bodyOptions);

  // --------------------------------------------------
  // BOTTOM SECTION
  // --------------------------------------------------

  const sectionY = 350;
  const sectionHeight = 176;
  const sectionGap = 12;

  const subjectsWidth = contentWidth * 0.7;
  const principalX = left + subjectsWidth + sectionGap;
  const principalWidth = right - principalX;

  // --------------------------------------------------
  // SUBJECTS CONTAINER
  // --------------------------------------------------

  doc
    .roundedRect(left, sectionY, subjectsWidth, sectionHeight, 5)
    .lineWidth(0.8)
    .strokeColor(BORDER)
    .stroke();

  doc
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor(NAVY)
    .text("SUBJECTS STUDIED", left + 10, sectionY + 9, {
      width: subjectsWidth - 20,
    });

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(MUTED)
    .text("Subject codes and classifications", left + 10, sectionY + 21, {
      width: subjectsWidth - 20,
    });

  const allSubjects = data.subjects || [];

  const splitIndex = Math.ceil(allSubjects.length / 2);

  const firstSubjects = allSubjects.slice(0, splitIndex);
  const secondSubjects = allSubjects.slice(splitIndex);

  const tableGap = 8;
  const tableX = left + 9;
  const tableY = sectionY + 34;
  const tableWidth = (subjectsWidth - 18 - tableGap) / 2;

  const headerHeight = 14;
  const availableTableHeight = sectionHeight - 44;
  const availableRowsHeight = availableTableHeight - headerHeight;

  const maxRows = Math.max(firstSubjects.length, secondSubjects.length);

  const subjectTextWidth = tableWidth - 42 - 76 - 8;

  const fontSizes = [7.2, 6.8, 6.4, 6.0, 5.8, 5.6, 5.4, 5.2];

  let selectedFontSize = 5.2;
  let rowHeights: number[] = [];
  let layoutFits = false;

  // Measure both tables and choose a font size that fits.
  for (const fontSize of fontSizes) {
    const getSubjectRowHeight = (
      subjects: TestimonialPdfData["subjects"],
    ): number[] => {
      return subjects.map((subject) => {
        doc.font("Helvetica").fontSize(fontSize);

        const textHeight = doc.heightOfString(subject.subjectName || "N/A", {
          width: subjectTextWidth,
          lineGap: 0,
        });

        return Math.max(15, textHeight + 6);
      });
    };

    const firstHeights = getSubjectRowHeight(firstSubjects);
    const secondHeights = getSubjectRowHeight(secondSubjects);

    const calculatedHeights = Array.from({ length: maxRows }, (_, index) =>
      Math.max(firstHeights[index] || 15, secondHeights[index] || 15),
    );

    const requiredHeight = calculatedHeights.reduce(
      (total, height) => total + height,
      0,
    );

    if (requiredHeight <= availableRowsHeight) {
      selectedFontSize = fontSize;
      rowHeights = calculatedHeights;
      layoutFits = true;
      break;
    }
  }

  // Compact fallback for unusually large subject lists.
  if (!layoutFits && maxRows > 0) {
    selectedFontSize = 5.2;

    const compactRowHeight = Math.max(9, availableRowsHeight / maxRows);

    rowHeights = Array(maxRows).fill(compactRowHeight);
  }

  if (allSubjects.length === 0) {
    doc
      .font("Helvetica-Oblique")
      .fontSize(8)
      .fillColor(MUTED)
      .text("No subjects have been recorded.", tableX, tableY + 10, {
        width: subjectsWidth - 18,
        align: "center",
      });
  } else {
    const singleLineFallback = !layoutFits;

    drawSubjectTable(
      doc,
      firstSubjects,
      tableX,
      tableY,
      tableWidth,
      rowHeights,
      selectedFontSize,
      singleLineFallback,
    );

    if (secondSubjects.length > 0) {
      drawSubjectTable(
        doc,
        secondSubjects,
        tableX + tableWidth + tableGap,
        tableY,
        tableWidth,
        rowHeights,
        selectedFontSize,
        singleLineFallback,
      );
    }
  }

  // --------------------------------------------------
  // PRINCIPAL AUTHENTICATION CONTAINER
  // --------------------------------------------------

  doc
    .roundedRect(principalX, sectionY, principalWidth, sectionHeight, 5)
    .lineWidth(0.8)
    .strokeColor(BORDER)
    .stroke();

  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(NAVY)
    .text("PRINCIPAL'S AUTHENTICATION", principalX + 7, sectionY + 9, {
      width: principalWidth - 14,
      align: "center",
      ellipsis: true,
    });

  // Official seal
  const sealCenterX = principalX + principalWidth / 2;
  const sealCenterY = sectionY + 64;

  doc.save();

  doc
    .lineWidth(1.2)
    .dash(3, { space: 2 })
    .strokeColor(GOLD)
    .circle(sealCenterX, sealCenterY, 26)
    .stroke();

  doc.undash();

  doc
    .lineWidth(0.6)
    .strokeColor(GOLD)
    .circle(sealCenterX, sealCenterY, 21)
    .stroke();

  doc.restore();

  doc
    .font("Helvetica-Bold")
    .fontSize(7)
    .fillColor(NAVY)
    .text("OFFICIAL", sealCenterX - 25, sealCenterY - 5, {
      width: 50,
      align: "center",
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(7)
    .fillColor(NAVY)
    .text("SEAL", sealCenterX - 25, sealCenterY + 5, {
      width: 50,
      align: "center",
    });

  // Signature line
  doc
    .lineWidth(0.8)
    .strokeColor(NAVY)
    .moveTo(principalX + 15, sectionY + 122)
    .lineTo(principalX + principalWidth - 15, sectionY + 122)
    .stroke();

  doc
    .font("Helvetica-Bold")
    .fontSize(8)
    .fillColor(NAVY)
    .text(data.principalName, principalX + 7, sectionY + 127, {
      width: principalWidth - 14,
      align: "center",
      ellipsis: true,
    });

  doc
    .font("Helvetica")
    .fontSize(7)
    .fillColor(MUTED)
    .text("Principal", principalX + 7, sectionY + 140, {
      width: principalWidth - 14,
      align: "center",
    });

  doc
    .font("Helvetica")
    .fontSize(6.5)
    .fillColor(MUTED)
    .text(data.institution.name, principalX + 7, sectionY + 152, {
      width: principalWidth - 14,
      align: "center",
      ellipsis: true,
    });

  // --------------------------------------------------
  // FOOTER
  // --------------------------------------------------

  const footerY = pageHeight - 44;
  const footerX = borderX + 36;
  const footerWidth = borderWidth - 72;
  const footerHeight = 18;

  doc.rect(footerX, footerY, footerWidth, footerHeight).fill(NAVY);

  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(WHITE)
    .text(
      `${data.institution.name}  |  ${data.institution.website || ""}  |  OFFICIAL DOCUMENT | System Generated.`,
      footerX + 8,
      footerY + 6,
      {
        width: footerWidth - 16,
        align: "center",
        ellipsis: true,
      },
    );

  doc.end();

  return pdfPromise;
};
