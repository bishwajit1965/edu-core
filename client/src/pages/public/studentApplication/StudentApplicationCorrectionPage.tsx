import { useState, type ComponentProps } from "react";
import { useParams } from "react-router-dom";
import PublicPageHeader from "../../../components/public/PublicPageHeader";
import Input from "../../../components/ui/Input";
import { LucideIcon } from "../../../components/ui/LucideIcons";
import Button from "../../../components/ui/Button";
import {
  requestCorrectionOtp,
  verifyCorrectionOtp,
  resubmitStudentApplication,
} from "../../../features/publicApiServices/studentApplicationPublicApiService/studentApplicationPublicApiService.js";
import StudentApplicationForm from "./StudentApplicationForm.js";
import {
  emptyAddress,
  initialApplicationForm,
  type ApplicationFormData,
  type CorrectionApplication,
} from "../../../features/studentApplicationApiservice/publicApiServices/studentApplicationPublicApiService/studentApplicationPublicApiService.js";

type ApplicationCorrectionStep = 1 | 2 | 3;

const getErrorMessage = (error: unknown): string => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (
      error as {
        response?: {
          data?: { message?: string };
        };
      }
    ).response;

    if (response?.data?.message) {
      return response.data.message;
    }
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
};

type ExistingApplicationDocument = {
  documentType: string;
  label: string;
  url: string;
  publicId: string;
  resourceType?: string;
  format?: string;
  bytes?: number;
  file?: File | null;
};

const StudentApplicationCorrectionPage = () => {
  const { applicationNumber } = useParams<{
    applicationNumber: string;
  }>();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Application progress
  const [currentStep, setCurrentStep] = useState<ApplicationCorrectionStep>(1);

  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  // const isSubmitting = false;

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [verifiedEmail, setVerifiedEmail] = useState("");

  // Application fetched on successful OTP verification
  const [application, setApplication] = useState<unknown>(null);

  const [applicationForm, setApplicationForm] = useState<ApplicationFormData>(
    initialApplicationForm,
  );

  const [isResubmitted, setIsResubmitted] = useState(false);

  const updateApplicationField = <K extends keyof ApplicationFormData>(
    field: K,
    value: ApplicationFormData[K],
  ) => {
    setApplicationForm((previousForm) => ({
      ...previousForm,
      [field]: value,
    }));
  };

  const updatePresentAddress = (
    address: ApplicationFormData["presentAddress"],
  ) => {
    setApplicationForm((previousForm) => ({
      ...previousForm,
      presentAddress: address,
    }));
  };

  const handleSameAddressChange = (checked: boolean) => {
    setApplicationForm((previousForm) => ({
      ...previousForm,
      isPermanentAddressSame: checked,
      permanentAddress: checked
        ? { ...previousForm.presentAddress }
        : { ...emptyAddress },
    }));
  };

  const [existingPhotoUrl, setExistingPhotoUrl] = useState("");
  const [photograph, setPhotograph] = useState<File | null>(null);
  const [existingDocuments, setExistingDocuments] = useState<
    ExistingApplicationDocument[]
  >([]);

  console.log("APPLICATION", application);

  const steps = [
    { number: 1, label: "Open Correction Link" },
    { number: 2, label: "Verify Registered Email" },
    { number: 3, label: "Correct Application" },
  ];

  // ==================APPLICATION CORRECTION HANDLERS ==================

  // Request Correction OTP
  const handleRequestOtp = async () => {
    setErrorMessage("");
    setMessage("");

    if (!applicationNumber) {
      setErrorMessage("Application number is missing.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }

    try {
      setIsSendingOtp(true);

      const response = await requestCorrectionOtp({
        applicationNumber,
        email: normalizedEmail,
      });

      if (!response.success) {
        throw new Error(response.message || "Unable to send OTP.");
      }

      setOtpSent(true);
      setOtp("");
      setCurrentStep(2);

      setMessage(
        response.message || "An OTP has been sent to your email address.",
      );
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    setErrorMessage("");
    setMessage("");

    if (!applicationNumber) {
      setErrorMessage("Application number is missing.");
      return;
    }

    if (!email.trim()) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }

    if (!otp.trim()) {
      setErrorMessage("Please enter the OTP sent to your email.");
      return;
    }

    try {
      setIsVerifyingOtp(true);

      const normalizedEmail = email.trim().toLowerCase();

      const response = await verifyCorrectionOtp({
        applicationNumber,
        email: normalizedEmail,
        otp: otp.trim(),
      });

      if (!response.success) {
        throw new Error(response.message || "OTP verification failed.");
      }

      const verifiedApplication = (
        response.data as { application: CorrectionApplication }
      ).application;

      setApplication(verifiedApplication);
      setApplicationForm(mapApplicationToForm(verifiedApplication));

      setExistingPhotoUrl(
        (
          verifiedApplication as CorrectionApplication & {
            photo?: { url?: string | null };
          }
        ).photo?.url ?? "",
      );
      const documents =
        (
          verifiedApplication as CorrectionApplication & {
            documents?: ExistingApplicationDocument[];
          }
        ).documents ?? [];
      setExistingDocuments(documents);

      setVerifiedEmail(normalizedEmail);
      setIsVerified(true);
      setCurrentStep(3);

      setMessage(response.message || "Email verified successfully.");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // ============ Correction form mapper ================
  const mapApplicationToForm = (
    application: CorrectionApplication,
  ): ApplicationFormData => ({
    ...initialApplicationForm,

    name: application.name ?? "",
    dateOfBirth: application.dateOfBirth
      ? new Date(application.dateOfBirth).toISOString().slice(0, 10)
      : "",
    gender: application.gender ?? "",

    fatherName: application.fatherName ?? "",
    fatherOccupation: application.fatherOccupation ?? "",
    fatherNationalId: application.fatherNationalId ?? "",

    motherName: application.motherName ?? "",
    motherOccupation: application.motherOccupation ?? "",
    guardianMobile: application.guardianMobile ?? "",
    yearlyFamilyIncome: application.yearlyFamilyIncome?.toString() ?? "",

    presentAddress: application.presentAddress ?? { ...emptyAddress },
    permanentAddress: application.permanentAddress ?? { ...emptyAddress },
    isPermanentAddressSame: application.isPermanentAddressSame ?? false,

    previousInstitution: application.previousInstitution ?? "",
    previousClass: application.previousClass ?? "",
    previousRoll: application.previousRoll ?? "",
    previousRegistrationNumber: application.previousRegistrationNumber ?? "",
    previousGPA: application.previousGPA?.toString() ?? "",
  });

  const handleDocumentChange = (documentType: string, file: File | null) => {
    setExistingDocuments((documents) =>
      documents.map((document) =>
        document.documentType === documentType
          ? { ...document, file }
          : document,
      ),
    );
  };

  const handleSubmitApplication = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setErrorMessage("");
    setMessage("");
    if (!applicationNumber) {
      setErrorMessage("Application number is missing");
      return;
    }

    if (!isVerified || !verifiedEmail) {
      setErrorMessage("Please verify your email first.");
      return;
    }

    try {
      setIsSubmitting(true);

      // Map frontend form fields to StudentApplication database fields.
      const payload = {
        name: applicationForm.name,
        dateOfBirth: applicationForm.dateOfBirth,
        gender: applicationForm.gender,

        fatherName: applicationForm.fatherName,
        fatherOccupation: applicationForm.fatherOccupation,
        fatherNationalId: applicationForm.fatherNationalId,

        motherName: applicationForm.motherName,
        motherOccupation: applicationForm.motherOccupation,
        guardianMobile: applicationForm.guardianMobile,
        yearlyFamilyIncome: applicationForm.yearlyFamilyIncome
          ? Number(applicationForm.yearlyFamilyIncome)
          : undefined,

        presentAddress: applicationForm.presentAddress,
        permanentAddress: applicationForm.permanentAddress,
        isPermanentAddressSame: applicationForm.isPermanentAddressSame,

        previousInstitution: applicationForm.previousInstitution,
        previousClass: applicationForm.previousClass,
        previousRoll: applicationForm.previousRoll,
        previousRegistrationNumber: applicationForm.previousRegistrationNumber,
        previousGPA: applicationForm.previousGPA
          ? Number(applicationForm.previousGPA)
          : undefined,

        documentTypes: existingDocuments
          .filter(({ file }) => file !== null && file !== undefined)
          .map(({ documentType }) => documentType),
      };
      const formData = new FormData();

      // Backend expects the application data under "data".
      formData.append("data", JSON.stringify(payload));

      // Add photograph only when a replacement is selected.
      if (photograph) {
        formData.append("photograph", photograph);
      }

      // Add only newly selected supporting documents.
      existingDocuments.forEach(({ file }) => {
        if (file) {
          formData.append("documents", file);
        }
      });

      const response = await resubmitStudentApplication(
        applicationNumber,
        formData,
      );

      if (!response.success) {
        throw new Error(response.message || "Application resubmission failed.");
      }
      setIsResubmitted(true);
      setMessage(response.message || "Application resubmitted successfully.");

      setApplication((previousApplication: unknown) => {
        if (
          typeof previousApplication !== "object" ||
          previousApplication === null
        ) {
          return previousApplication;
        }

        return {
          ...previousApplication,
          status: "RESUBMITTED",
        };
      });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedProgramme = (
    application as {
      selectedProgramme?: ComponentProps<
        typeof StudentApplicationForm
      >["selectedProgramme"];
    } | null
  )?.selectedProgramme;
  const existingStudentName =
    (application as { name?: string | null } | null)?.name ?? "";
  const existingStudentId =
    (application as { studentId?: string | null } | null)?.studentId ?? "";

  return (
    <div className="min-h-screen">
      <PublicPageHeader
        title="Application Correction"
        breadcrumbs={[
          { label: "HOME", href: "/" },
          { label: "APPLICATION CORRECTION" },
        ]}
        description="Verify your registered email and make the necessary application corrections."
      />

      {/* Page contents follow */}
      <div className="px-4 lg:px-0">
        {/* Application Progress */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {steps.map((step) => {
            // const active = currentStep === step.number;
            // const completed = currentStep > step.number;

            const active = !isResubmitted && currentStep === step.number;

            const completed = isResubmitted || currentStep > step.number;

            return (
              <div
                key={step.number}
                className={`rounded-lg border p-4 ${
                  active
                    ? "border-primary bg-primary/5"
                    : completed
                      ? "border-green-200 bg-green-50"
                      : "border-gray-200 bg-white"
                }`}
              >
                <div
                  className={`mb-2 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                    active
                      ? "bg-primary text-white"
                      : completed
                        ? "bg-green-600 text-white"
                        : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {completed ? "✓" : `0${step.number}`}
                </div>

                <p
                  className={`text-sm font-semibold ${
                    active
                      ? "text-primary"
                      : completed
                        ? "text-green-700"
                        : "text-gray-500"
                  }`}
                >
                  {step.label}
                </p>
              </div>
            );
          })}
        </div>

        {/* Application Number */}
        <p className="my-6 text-sm uppercase text-gray-600 font-bold">
          Application ID ↬{" "}
          <span className="font-extrabold">{applicationNumber}</span>
        </p>

        {/* Email Verification */}
        {!isVerified && (
          <div className="space-y-4">
            <Input
              label="Registered Email:"
              icon={LucideIcon.MailPlus}
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email..."
            />

            {otpSent && (
              <Input
                label="Verification OTP:"
                name="otp"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter OTP"
              />
            )}

            {/* Feedback */}
            {message && (
              <p className="rounded-lg border border-green-300 bg-green-50 p-4 text-sm text-green-700">
                {message}
              </p>
            )}

            {errorMessage && (
              <p className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">
                {errorMessage}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                type="button"
                size="lg"
                variant="primary"
                disabled={!email.trim() || isSendingOtp || isVerifyingOtp}
                onClick={handleRequestOtp}
              >
                {isSendingOtp ? (
                  <LucideIcon.Loader size={20} className="animate-spin" />
                ) : (
                  <LucideIcon.Send size={20} />
                )}
                {isSendingOtp
                  ? "Sending..."
                  : otpSent
                    ? "Resend OTP"
                    : "Send OTP"}
              </Button>

              {otpSent && (
                <Button
                  type="button"
                  size="lg"
                  variant="primary"
                  disabled={!otp.trim() || isVerifyingOtp || isSendingOtp}
                  onClick={handleVerifyOtp}
                >
                  {isVerifyingOtp ? (
                    <LucideIcon.Loader className="animate-spin" />
                  ) : (
                    <LucideIcon.CheckCheckIcon />
                  )}
                  Verify OTP
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Verified Email */}
        {isVerified && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <p className="font-semibold text-green-700">
              <LucideIcon.CheckCheckIcon className="mr-2 inline" />
              Email verified successfully.
            </p>

            <p className="mt-2 text-sm text-green-700">
              Verified email: {verifiedEmail}
            </p>

            {/* Application correction form will be added here. */}

            {currentStep === 3 && (
              <StudentApplicationForm
                mode="correction"
                applicationForm={applicationForm}
                updateApplicationField={updateApplicationField}
                updatePresentAddress={updatePresentAddress}
                handleSameAddressChange={handleSameAddressChange}
                selectedProgramme={selectedProgramme}
                verifiedEmail={verifiedEmail}
                existingPhotoUrl={existingPhotoUrl}
                existingStudentName={existingStudentName}
                existingStudentId={existingStudentId}
                photograph={photograph}
                setPhotograph={setPhotograph}
                applicationDocuments={Object.fromEntries(
                  existingDocuments.map(({ documentType, file }) => [
                    documentType,
                    file ?? null,
                  ]),
                )}
                existingDocuments={existingDocuments}
                handleDocumentChange={handleDocumentChange}
                errorMessage={errorMessage}
                message={message}
                isSubmitting={isSubmitting}
                onSubmit={handleSubmitApplication}
                onBack={() => setCurrentStep(2)}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentApplicationCorrectionPage;
