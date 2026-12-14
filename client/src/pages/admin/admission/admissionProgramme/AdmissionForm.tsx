import { useEffect, useState, type FormEvent } from "react";
import type {
  IAdmissionProgramme,
  CreateAdmissionProgrammePayload,
  UpdateAdmissionProgrammePayload,
} from "../admissionProgrammeApiService";
import { ADMISSION_DOCUMENT_TYPES } from "../admissionProgramme.constants";

interface AcademicProgrammeOption {
  _id: string;
  name: string;
  code: string;
  level: string;
  isActive: boolean;
  isDeleted: boolean;
}

type DocumentDraft = {
  documentType: (typeof ADMISSION_DOCUMENT_TYPES)[number];
  label: string;
  isRequired: boolean;
  allowedMimeTypes: string[];
  maxSizeInMB: number;
};

interface AdmissionProgrammeFormProps {
  initialData?: IAdmissionProgramme | null;
  academicProgrammes: AcademicProgrammeOption[];
  isSubmitting?: boolean;
  onSubmit: (
    payload: CreateAdmissionProgrammePayload | UpdateAdmissionProgrammePayload,
  ) => Promise<void>;
  onCancel: () => void;
}

const MIME_OPTIONS = [
  { label: "PDF", value: "application/pdf" },
  { label: "JPEG", value: "image/jpeg" },
  { label: "PNG", value: "image/png" },
];

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

const sectionClass = "rounded-xl border border-gray-200 bg-white p-5 space-y-4";

const getInitialDocuments = (
  data?: IAdmissionProgramme | null,
): DocumentDraft[] => {
  if (!data?.requiredDocuments?.length) {
    return [
      {
        documentType: "PHOTOGRAPH",
        label: "Recent Passport Size Photograph",
        isRequired: true,
        allowedMimeTypes: ["image/jpeg", "image/png"],
        maxSizeInMB: 2,
      },
    ];
  }

  return data.requiredDocuments.map((document) => ({
    documentType: document.documentType as DocumentDraft["documentType"],
    label: document.label,
    isRequired: document.isRequired,
    allowedMimeTypes: [...document.allowedMimeTypes],
    maxSizeInMB: document.maxSizeInMB,
  }));
};

const AdmissionProgrammeForm = ({
  initialData,
  academicProgrammes,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: AdmissionProgrammeFormProps) => {
  const [academicProgramme, setAcademicProgramme] = useState("");
  const [academicSession, setAcademicSession] = useState("");
  const [applicationStartDate, setApplicationStartDate] = useState("");
  const [applicationEndDate, setApplicationEndDate] = useState("");
  const [isAdmissionOpen, setIsAdmissionOpen] = useState(false);

  const [minimumAge, setMinimumAge] = useState("");
  const [maximumAge, setMaximumAge] = useState("");
  const [previousQualification, setPreviousQualification] = useState("");
  const [minimumGPA, setMinimumGPA] = useState("");

  const [documents, setDocuments] = useState<DocumentDraft[]>([]);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    setAcademicProgramme(initialData?.academicProgramme?._id ?? "");
    setAcademicSession(initialData?.academicSession ?? "");

    setApplicationStartDate(
      initialData?.applicationStartDate?.slice(0, 10) ?? "",
    );
    setApplicationEndDate(initialData?.applicationEndDate?.slice(0, 10) ?? "");

    setIsAdmissionOpen(initialData?.isAdmissionOpen ?? false);

    setMinimumAge(initialData?.eligibility?.minimumAge?.toString() ?? "");
    setMaximumAge(initialData?.eligibility?.maximumAge?.toString() ?? "");
    setPreviousQualification(
      initialData?.eligibility?.previousQualification ?? "",
    );
    setMinimumGPA(initialData?.eligibility?.minimumGPA?.toString() ?? "");

    setDocuments(getInitialDocuments(initialData));
    setFormError("");
  }, [initialData]);

  const updateDocument = (index: number, changes: Partial<DocumentDraft>) => {
    setDocuments((current) =>
      current.map((document, i) =>
        i === index ? { ...document, ...changes } : document,
      ),
    );
  };

  const addDocument = () => {
    setDocuments((current) => [
      ...current,
      {
        documentType: "OTHER",
        label: "",
        isRequired: true,
        allowedMimeTypes: ["application/pdf"],
        maxSizeInMB: 2,
      },
    ]);
  };

  const removeDocument = (index: number) => {
    setDocuments((current) => current.filter((_, i) => i !== index));
  };

  const toggleMimeType = (
    index: number,
    mimeType: string,
    checked: boolean,
  ) => {
    const current = documents[index];

    const allowedMimeTypes = checked
      ? [...new Set([...current.allowedMimeTypes, mimeType])]
      : current.allowedMimeTypes.filter((type) => type !== mimeType);

    updateDocument(index, { allowedMimeTypes });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (!academicProgramme || !academicSession.trim()) {
      setFormError("Academic programme and academic session are required.");
      return;
    }

    if (!applicationStartDate || !applicationEndDate) {
      setFormError("Both application dates are required.");
      return;
    }

    if (applicationStartDate > applicationEndDate) {
      setFormError("Application start date cannot be after end date.");
      return;
    }

    if (minimumAge && maximumAge && Number(minimumAge) > Number(maximumAge)) {
      setFormError("Minimum age cannot be greater than maximum age.");
      return;
    }

    if (minimumGPA && (Number(minimumGPA) < 0 || Number(minimumGPA) > 5)) {
      setFormError("Minimum GPA must be between 0 and 5.");
      return;
    }

    if (
      documents.some(
        (document) =>
          !document.label.trim() ||
          document.allowedMimeTypes.length === 0 ||
          document.maxSizeInMB < 1,
      )
    ) {
      setFormError(
        "Every document needs a label, at least one allowed file type, and a valid file size.",
      );
      return;
    }

    const eligibility = {
      ...(minimumAge !== "" && { minimumAge: Number(minimumAge) }),
      ...(maximumAge !== "" && { maximumAge: Number(maximumAge) }),
      ...(previousQualification.trim() && {
        previousQualification: previousQualification.trim(),
      }),
      ...(minimumGPA !== "" && { minimumGPA: Number(minimumGPA) }),
    };

    const payload = {
      academicProgramme,
      academicSession: academicSession.trim(),
      applicationStartDate: `${applicationStartDate}T00:00:00.000Z`,
      applicationEndDate: `${applicationEndDate}T23:59:59.999Z`,
      isAdmissionOpen,
      eligibility,
      requiredDocuments: documents.map((document) => ({
        ...document,
        label: document.label.trim(),
        maxSizeInMB: Number(document.maxSizeInMB),
      })),
    };

    try {
      await onSubmit(
        payload as
          | CreateAdmissionProgrammePayload
          | UpdateAdmissionProgrammePayload,
      );
    } catch (error) {
      console.error("Admission programme submission failed:", error);
      setFormError("Unable to save admission programme. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Programme Information */}
      <section className={sectionClass}>
        <div>
          <h3 className="text-base font-semibold text-gray-800">
            Programme Information
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Select the academic programme and admission session.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              Academic Programme <span className="text-red-500">*</span>
            </label>
            <select
              className={inputClass}
              value={academicProgramme}
              onChange={(e) => setAcademicProgramme(e.target.value)}
              required
            >
              <option value="">Select programme</option>
              {academicProgrammes.map((programme) => (
                <option key={programme._id} value={programme._id}>
                  {programme.name} ({programme.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Academic Session <span className="text-red-500">*</span>
            </label>
            <input
              className={inputClass}
              value={academicSession}
              onChange={(e) => setAcademicSession(e.target.value)}
              placeholder="e.g. 2027"
              required
            />
          </div>
        </div>
      </section>

      {/* Application Schedule */}
      <section className={sectionClass}>
        <div>
          <h3 className="text-base font-semibold text-gray-800">
            Application Schedule
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Define the application opening and closing dates.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              Application Start Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              className={inputClass}
              value={applicationStartDate}
              onChange={(e) => setApplicationStartDate(e.target.value)}
              required
            />
          </div>

          <div>
            <label className={labelClass}>
              Application End Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              className={inputClass}
              min={applicationStartDate || undefined}
              value={applicationEndDate}
              onChange={(e) => setApplicationEndDate(e.target.value)}
              required
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-gray-50 p-3">
          <input
            type="checkbox"
            checked={isAdmissionOpen}
            onChange={(e) => setIsAdmissionOpen(e.target.checked)}
            className="h-4 w-4 accent-blue-600"
          />
          <span>
            <span className="block text-sm font-medium text-gray-800">
              Open admission
            </span>
            <span className="block text-xs text-gray-500">
              Allow applicants to apply for this programme.
            </span>
          </span>
        </label>
      </section>

      {/* Eligibility */}
      <section className={sectionClass}>
        <div>
          <h3 className="text-base font-semibold text-gray-800">
            Eligibility Criteria
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            These fields are optional. Leave them blank when not applicable.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>Minimum Age</label>
            <input
              type="number"
              min="0"
              className={inputClass}
              value={minimumAge}
              onChange={(e) => setMinimumAge(e.target.value)}
              placeholder="e.g. 11"
            />
          </div>

          <div>
            <label className={labelClass}>Maximum Age</label>
            <input
              type="number"
              min="0"
              className={inputClass}
              value={maximumAge}
              onChange={(e) => setMaximumAge(e.target.value)}
              placeholder="e.g. 15"
            />
          </div>

          <div>
            <label className={labelClass}>Previous Qualification</label>
            <input
              className={inputClass}
              value={previousQualification}
              onChange={(e) => setPreviousQualification(e.target.value)}
              placeholder="e.g. Class Five"
            />
          </div>

          <div>
            <label className={labelClass}>Minimum GPA</label>
            <input
              type="number"
              min="0"
              max="5"
              step="0.01"
              className={inputClass}
              value={minimumGPA}
              onChange={(e) => setMinimumGPA(e.target.value)}
              placeholder="e.g. 3.00"
            />
          </div>
        </div>
      </section>

      {/* Required Documents */}
      <section className={sectionClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-gray-800">
              Required Documents
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Configure the documents applicants must upload.
            </p>
          </div>

          <button
            type="button"
            onClick={addDocument}
            className="rounded-lg border border-blue-600 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
          >
            + Add Document
          </button>
        </div>

        {documents.length === 0 && (
          <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
            No document requirements added.
          </div>
        )}

        {documents.map((document, index) => (
          <div
            key={index}
            className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-gray-700">
                Document {index + 1}
              </h4>

              <button
                type="button"
                onClick={() => removeDocument(index)}
                className="text-sm font-medium text-red-600 hover:text-red-700"
              >
                Remove
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Document Type</label>
                <select
                  className={inputClass}
                  value={document.documentType}
                  onChange={(e) =>
                    updateDocument(index, {
                      documentType: e.target
                        .value as DocumentDraft["documentType"],
                    })
                  }
                >
                  {ADMISSION_DOCUMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Display Label</label>
                <input
                  className={inputClass}
                  value={document.label}
                  onChange={(e) =>
                    updateDocument(index, { label: e.target.value })
                  }
                  placeholder="e.g. Birth Registration Certificate"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Maximum File Size (MB)</label>
                <input
                  type="number"
                  min="1"
                  className={inputClass}
                  value={document.maxSizeInMB}
                  onChange={(e) =>
                    updateDocument(index, {
                      maxSizeInMB: Number(e.target.value),
                    })
                  }
                  required
                />
              </div>

              <div className="flex items-center">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={document.isRequired}
                    onChange={(e) =>
                      updateDocument(index, {
                        isRequired: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-blue-600"
                  />
                  This document is mandatory
                </label>
              </div>
            </div>

            <div>
              <p className={labelClass}>Allowed File Types</p>
              <div className="flex flex-wrap gap-4">
                {MIME_OPTIONS.map((mime) => (
                  <label
                    key={mime.value}
                    className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
                  >
                    <input
                      type="checkbox"
                      checked={document.allowedMimeTypes.includes(mime.value)}
                      onChange={(e) =>
                        toggleMimeType(index, mime.value, e.target.checked)
                      }
                      className="h-4 w-4 accent-blue-600"
                    />
                    {mime.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? "Saving..."
            : initialData
              ? "Update Admission Programme"
              : "Create Admission Programme"}
        </button>
      </div>
    </form>
  );
};

export default AdmissionProgrammeForm;
