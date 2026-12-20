import Button from "../../../components/ui/Button";
import { LucideIcon } from "../../../components/ui/LucideIcons";
import Input from "../../../components/ui/Input.js";
import type { IPublicAdmissionProgramme } from "../../../features/publicApiServices/studentAdmissionPublicApiService/studentAdmissionPublicApiService.js";
import type {
  ApplicationAddress,
  ApplicationFormData,
} from "../../../features/studentApplicationApiservice/publicApiServices/studentApplicationPublicApiService/studentApplicationPublicApiService.js";

export interface ExistingApplicationDocument {
  documentType: string;
  label: string;
  url: string;
}

interface StudentApplicationFormProps {
  mode: "fresh" | "correction";

  applicationForm: ApplicationFormData;

  updateApplicationField: <K extends keyof ApplicationFormData>(
    field: K,
    value: ApplicationFormData[K],
  ) => void;

  updatePresentAddress: (address: ApplicationAddress) => void;
  handleSameAddressChange: (checked: boolean) => void;

  selectedProgramme?: IPublicAdmissionProgramme;

  verifiedEmail: string;

  existingPhotoUrl?: string;
  existingStudentName?: string;
  existingStudentId?: string;

  existingDocuments?: ExistingApplicationDocument[];

  photograph: File | null;
  setPhotograph: (file: File | null) => void;

  applicationDocuments: Record<string, File | null>;
  handleDocumentChange: (documentType: string, file: File | null) => void;

  errorMessage: string;
  message: string;
  isSubmitting: boolean;

  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onBack?: () => void;
}

const StudentApplicationForm = ({
  mode,
  applicationForm,
  updateApplicationField,
  updatePresentAddress,
  handleSameAddressChange,
  selectedProgramme,
  verifiedEmail,
  existingPhotoUrl = "",
  existingStudentName = "",
  existingStudentId = "",
  existingDocuments = [],
  photograph,
  setPhotograph,
  applicationDocuments,
  handleDocumentChange,
  errorMessage,
  message,
  isSubmitting,
  onSubmit,
  onBack,
}: StudentApplicationFormProps) => {
  const isCorrection = mode === "correction";

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Student Summary */}
      <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <div className="flex items-center gap-x-4">
          <div className="flex justify-center lg:justify-start">
            {existingPhotoUrl ? (
              <img
                src={existingPhotoUrl}
                alt="Student photograph"
                className="h-32 w-32 rounded-full bg-gray-200 object-cover p-1 shadow lg:h-28 lg:w-28"
              />
            ) : (
              <LucideIcon.User size={36} />
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {isCorrection
                ? "Correct Your Application"
                : "Student Application Details"}
            </h2>

            <p className="flex items-center gap-x-2 text-lg font-extrabold text-gray-800">
              <LucideIcon.UserCircle size={20} />
              {applicationForm.name || existingStudentName}
            </p>

            {existingStudentId && (
              <p className="flex items-center gap-x-2 text-sm font-bold text-gray-800">
                <LucideIcon.ListOrderedIcon size={16} />
                {existingStudentId}
              </p>
            )}

            <p className="mt-2 text-sm text-gray-600">
              {isCorrection
                ? "Review the information and correct the requested details."
                : "Complete the following information carefully."}
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-green-50 p-4">
          <p className="text-sm font-semibold text-green-800">
            Verified email: {verifiedEmail}
          </p>

          {selectedProgramme && (
            <p className="mt-1 text-sm text-gray-600">
              Programme: {selectedProgramme.academicProgramme.name} —{" "}
              {selectedProgramme.academicSession}
            </p>
          )}
        </div>
      </section>

      {/* 1. Student Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-5 border-b border-gray-300 pb-3 text-lg font-semibold">
          1. Student Information
        </h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Student Name *
            </label>
            <Input
              value={applicationForm.name}
              onChange={(e) => updateApplicationField("name", e.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Date of Birth *
            </label>
            <Input
              type="date"
              value={applicationForm.dateOfBirth}
              onChange={(e) =>
                updateApplicationField("dateOfBirth", e.target.value)
              }
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Gender *</label>
            <select
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
              value={applicationForm.gender}
              onChange={(e) =>
                updateApplicationField(
                  "gender",
                  e.target.value as ApplicationFormData["gender"],
                )
              }
              required
            >
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div className="grid lg:grid-cols-12 grid-cols-1 items-center justify-between gap-x-4">
            <div className="lg:col-span-10 col-span-12">
              <label className="mb-2 block text-sm font-medium">
                Photograph {isCorrection && existingPhotoUrl ? "" : "*"}
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setPhotograph(e.target.files?.[0] || null)}
                required={!isCorrection || (!existingPhotoUrl && !photograph)}
                className="w-full rounded-lg border border-gray-300 p-2 text-sm"
              />

              {isCorrection && existingPhotoUrl && (
                <a
                  href={existingPhotoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-sm text-primary underline"
                >
                  View current photograph
                </a>
              )}

              <p className="mt-1 text-xs text-gray-500">
                JPG, PNG or WebP. Maximum 5 MB.
              </p>

              {photograph && (
                <p className="mt-1 text-xs text-green-700">
                  New photograph selected: {photograph.name}
                </p>
              )}
            </div>
            {existingPhotoUrl ? (
              <div className="lg:col-span-2 col-span-12 flex justify-end">
                <img
                  src={existingPhotoUrl}
                  alt="Existing Image"
                  className="w-16 h-16 object-cover"
                />
              </div>
            ) : (
              <div className="">
                <LucideIcon.UserCircle size={36} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Father's Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-5 border-b border-gray-300 pb-3 text-lg font-semibold">
          2. Father's Information
        </h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Father's Name *
            </label>
            <Input
              value={applicationForm.fatherName}
              onChange={(e) =>
                updateApplicationField("fatherName", e.target.value)
              }
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Father's Occupation *
            </label>
            <Input
              value={applicationForm.fatherOccupation}
              onChange={(e) =>
                updateApplicationField("fatherOccupation", e.target.value)
              }
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Father's NID
            </label>
            <Input
              value={applicationForm.fatherNationalId}
              onChange={(e) =>
                updateApplicationField("fatherNationalId", e.target.value)
              }
            />
          </div>
        </div>
      </section>

      {/* 3. Mother's and Guardian Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-5 border-b border-gray-300 pb-3 text-lg font-semibold">
          3. Mother's and Guardian Information
        </h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Mother's Name *
            </label>
            <Input
              value={applicationForm.motherName}
              onChange={(e) =>
                updateApplicationField("motherName", e.target.value)
              }
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Mother's Occupation *
            </label>
            <Input
              value={applicationForm.motherOccupation}
              onChange={(e) =>
                updateApplicationField("motherOccupation", e.target.value)
              }
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Guardian Mobile *
            </label>
            <Input
              type="tel"
              value={applicationForm.guardianMobile}
              onChange={(e) =>
                updateApplicationField("guardianMobile", e.target.value)
              }
              placeholder="01XXXXXXXXX"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Monthly Family Income
            </label>
            <Input
              type="number"
              min="0"
              value={applicationForm.yearlyFamilyIncome}
              onChange={(e) =>
                updateApplicationField("yearlyFamilyIncome", e.target.value)
              }
            />
          </div>
        </div>
      </section>

      {/* 4. Address Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-5 border-b border-gray-300 pb-3 text-lg font-semibold">
          4. Address Information
        </h3>

        {(
          [
            ["village", "Village / House / Road"],
            ["postOffice", "Post Office"],
            ["postCode", "Post Code"],
            ["upazila", "Upazila"],
            ["district", "District"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className="mb-4">
            <label className="mb-2 block text-sm font-medium">
              Present {label} *
            </label>

            <Input
              value={applicationForm.presentAddress[key]}
              onChange={(e) =>
                updatePresentAddress({
                  ...applicationForm.presentAddress,
                  [key]: e.target.value,
                })
              }
              required
            />
          </div>
        ))}

        <label className="my-5 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={applicationForm.isPermanentAddressSame}
            onChange={(e) => handleSameAddressChange(e.target.checked)}
          />
          Permanent address is the same as present address.
        </label>

        <h4 className="mb-4 font-semibold text-gray-700">Permanent Address</h4>

        {(
          [
            ["village", "Village / House / Road"],
            ["postOffice", "Post Office"],
            ["postCode", "Post Code"],
            ["upazila", "Upazila"],
            ["district", "District"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className="mb-4">
            <label className="mb-2 block text-sm font-medium">
              Permanent {label} *
            </label>

            <Input
              value={applicationForm.permanentAddress[key]}
              disabled={applicationForm.isPermanentAddressSame}
              onChange={(e) =>
                updateApplicationField("permanentAddress", {
                  ...applicationForm.permanentAddress,
                  [key]: e.target.value,
                })
              }
              required
            />
          </div>
        ))}
      </section>

      {/* 5. Previous Academic Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-5 border-b border-gray-300 pb-3 text-lg font-semibold">
          5. Previous Academic Information
        </h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Previous Institution *
            </label>
            <Input
              value={applicationForm.previousInstitution}
              onChange={(e) =>
                updateApplicationField("previousInstitution", e.target.value)
              }
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Previous Class *
            </label>
            <Input
              value={applicationForm.previousClass}
              onChange={(e) =>
                updateApplicationField("previousClass", e.target.value)
              }
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Previous Roll
            </label>
            <Input
              value={applicationForm.previousRoll}
              onChange={(e) =>
                updateApplicationField("previousRoll", e.target.value)
              }
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Previous Registration Number
            </label>
            <Input
              value={applicationForm.previousRegistrationNumber}
              onChange={(e) =>
                updateApplicationField(
                  "previousRegistrationNumber",
                  e.target.value,
                )
              }
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Previous GPA
            </label>
            <Input
              type="number"
              min="0"
              max="5"
              step="0.01"
              value={applicationForm.previousGPA}
              onChange={(e) =>
                updateApplicationField("previousGPA", e.target.value)
              }
            />
          </div>
        </div>
      </section>

      {/* 6. Required Documents */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-5 border-b border-gray-300 pb-3 text-lg font-semibold">
          6. Uploaded Documents
        </h3>

        <div className="space-y-4">
          {Object.entries(applicationDocuments).map(([documentType, file]) => (
            <div key={documentType}>
              <label className="mb-2 block text-sm font-medium">
                {documentType}
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(event) =>
                  handleDocumentChange(
                    documentType,
                    event.target.files?.[0] ?? null,
                  )
                }
                className="w-full rounded-lg border border-gray-300 p-2 text-sm"
              />
              {file && (
                <p className="mt-1 text-xs text-green-700">
                  Selected: {file.name}
                </p>
              )}
            </div>
          ))}

          {existingDocuments.length > 0 ? (
            existingDocuments.map((document) => (
              <div
                key={document.documentType}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-4"
              >
                <div>
                  <p className="font-medium text-gray-800">{document.label}</p>
                  <p className="text-xs text-gray-500">
                    {document.documentType}
                  </p>
                </div>

                <a
                  href={document.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-primary underline"
                >
                  View uploaded document
                </a>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500">
              No supporting documents were uploaded with this application.
            </p>
          )}
        </div>
      </section>

      {/* Feedback */}
      {errorMessage && (
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {message && (
        <p className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {message}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-wrap justify-between gap-3">
        {onBack && (
          <Button type="button" variant="outline" size="lg" onClick={onBack}>
            <LucideIcon.ArrowBigLeft size={20} />
            Back
          </Button>
        )}

        <Button
          type="submit"
          size="lg"
          variant="primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <LucideIcon.Loader size={20} className="animate-spin" />
          ) : (
            <LucideIcon.CheckCircle size={20} />
          )}

          {isSubmitting
            ? isCorrection
              ? "Resubmitting..."
              : "Submitting..."
            : isCorrection
              ? "Resubmit Application"
              : "Submit Application"}
        </Button>
      </div>
    </form>
  );
};

export default StudentApplicationForm;
