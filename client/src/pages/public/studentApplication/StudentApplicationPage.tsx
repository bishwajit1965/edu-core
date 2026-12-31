import { useCallback, useEffect, useState } from "react";
import PublicPageContainer from "../../../components/public/PublicPageContainer";
import PublicPageHeader from "../../../components/public/PublicPageHeader";
import Button from "../../../components/ui/Button";
import { LucideIcon } from "../../../components/ui/LucideIcons";
import QueryStateHandler from "../../../components/ui/QueryStateHandler.js";
import { useApiQuery } from "../../../hooks/apiQuery/useApiQuery.js";
import {
  getAllPublicAdmissionProgrammes,
  type IPublicAdmissionProgramme,
} from "../../../features/publicApiServices/studentAdmissionPublicApiService/studentAdmissionPublicApiService.js";
import { PUBLIC_QUERY_KEY_CONSTANTS } from "../../../components/apiKeyConstants/publicApiKeyConstants/publicQueryKeyConstants.js";
import { FormatDate } from "../../../helpers/FormatDate.js";
import {
  createStudentApplication,
  getStudentIfExistsToPrefill,
  requestApplicationOtp,
  verifyApplicationOtp,
} from "../../../features/publicApiServices/studentApplicationPublicApiService/studentApplicationPublicApiService.js";
import Input from "../../../components/ui/Input.js";
import {
  emptyAddress,
  initialApplicationForm,
  type ApplicationAddress,
  type ApplicationFormData,
} from "../../../features/studentApplicationApiservice/publicApiServices/studentApplicationPublicApiService/studentApplicationPublicApiService.js";

type ApplicationStep = 1 | 2 | 3;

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

const StudentApplicationPage = () => {
  // Application progress
  const [currentStep, setCurrentStep] = useState<ApplicationStep>(1);

  // Programme selection
  const [selectedProgrammeId, setSelectedProgrammeId] = useState("");

  // Email verification
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");

  // API states
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Application form states

  const [applicationForm, setApplicationForm] = useState<ApplicationFormData>(
    initialApplicationForm,
  );

  const [photograph, setPhotograph] = useState<File | null>(null);

  const [applicationDocuments, setApplicationDocuments] = useState<
    Record<string, File | null>
  >({});

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isApplicationSubmitted, setIsApplicationSubmitted] = useState(false);

  const [submittedApplicationNumber, setSubmittedApplicationNumber] = useState<
    string | null
  >(null);

  // ================== API QUERIES ===================

  // Student to prefill if exists as an applicant
  const {
    data: student,
    isLoading: isStudentLoading,
    isSuccess: isStudentLookupComplete,
  } = useApiQuery({
    key: [...PUBLIC_QUERY_KEY_CONSTANTS.STUDENT_APPLICATION_PREFILL, email],
    queryFn: () => getStudentIfExistsToPrefill(email as string),
    enabled: !!email && verifiedEmail === email.trim().toLowerCase(),
  });

  // Fetching public api programmes
  const {
    data: publicAdmissionProgrammes = [],
    isLoading,
    isPending,
    isError,
    error,
  } = useApiQuery({
    key: [...PUBLIC_QUERY_KEY_CONSTANTS.PUBLIC_ADMISSION_PROGRAMMES],
    queryFn: getAllPublicAdmissionProgrammes,
  });

  const [existingPhotoUrl, setExistingPhotoUrl] = useState("");
  const [existingStudentName, setExistingStudentName] = useState("");
  const [existingStudentId, setExistingStudentId] = useState("");

  const mapExistingAddress = useCallback(
    (address: string): ApplicationAddress => {
      const parts = address.split(",").map((part) => part.trim());

      return {
        village: parts[0] || "",
        postOffice: parts[1] || "",
        postCode: parts[2] || "",
        upazila: parts[3] || "",
        district: parts[4] || "",
      };
    },
    [],
  );

  const applyStudentPrefill = useCallback(
    (student: unknown) => {
      const studentData = student as {
        prefill?: {
          name?: string;
          dateOfBirth?: string;
          gender?: string;
          fatherName?: string;
          fatherOccupation?: string;
          fatherNationalId?: string;
          motherName?: string;
          motherOccupation?: string;
          guardianMobile?: string;
          yearlyFamilyIncome?: number;
        };
        existingStudent?: {
          studentId?: string;
          presentAddress?: ApplicationAddress | string;
          photo?: { url?: string };
          permanentAddress?: ApplicationAddress | string;
          isPermanentAddressSame?: boolean;
        };
      };

      const prefill = studentData.prefill ?? {};

      const existingStudent = studentData.existingStudent;

      // Map present address
      const existingAddress = existingStudent?.presentAddress;

      const presentAddress: ApplicationAddress =
        typeof existingAddress === "string"
          ? mapExistingAddress(existingAddress)
          : (existingAddress ?? { ...emptyAddress });

      // Map permanent address
      const isPermanentAddressSame =
        existingStudent?.isPermanentAddressSame ?? false;

      const existingPermanentAddress = existingStudent?.permanentAddress;

      const permanentAddress: ApplicationAddress = isPermanentAddressSame
        ? { ...presentAddress }
        : typeof existingPermanentAddress === "string"
          ? mapExistingAddress(existingPermanentAddress)
          : (existingPermanentAddress ?? { ...emptyAddress });

      // Populate application form
      setApplicationForm((prev) => ({
        ...prev,
        name: prefill.name || "",
        dateOfBirth: prefill.dateOfBirth
          ? prefill.dateOfBirth.slice(0, 10)
          : "",
        gender: (prefill.gender?.toUpperCase() || "") as
          | "MALE"
          | "FEMALE"
          | "OTHER"
          | "",
        fatherName: prefill.fatherName || "",
        fatherOccupation: prefill.fatherOccupation || "",
        fatherNationalId: prefill.fatherNationalId || "",
        motherName: prefill.motherName || "",
        motherOccupation: prefill.motherOccupation || "",
        guardianMobile: prefill.guardianMobile || "",
        yearlyFamilyIncome:
          prefill.yearlyFamilyIncome !== undefined
            ? String(prefill.yearlyFamilyIncome)
            : "",
        presentAddress,
        permanentAddress,
        isPermanentAddressSame,
      }));

      // Populate existing student information
      setExistingStudentId(existingStudent?.studentId || "");
      setExistingStudentName(prefill.name || "");
      setExistingPhotoUrl(existingStudent?.photo?.url || "");
      setMessage("Existing student information has been prefilled.");
    },
    [mapExistingAddress],
  );

  useEffect(() => {
    if (!verifiedEmail || !isStudentLookupComplete || isStudentLoading) {
      return;
    }

    const prefillTimer = window.setTimeout(() => {
      if (student) {
        applyStudentPrefill(student);
      } else {
        setMessage(
          "No existing student record found. Please complete the application.",
        );
      }
    }, 0);

    return () => window.clearTimeout(prefillTimer);
  }, [
    student,
    verifiedEmail,
    isStudentLookupComplete,
    applyStudentPrefill,
    isStudentLoading,
  ]);

  // Only display open and non-deleted admission Programme
  const availableProgrammes = publicAdmissionProgrammes.filter(
    (admissionProgramme: IPublicAdmissionProgramme) =>
      admissionProgramme.isAdmissionOpen && !admissionProgramme.isDeleted,
  );

  const selectedProgramme = availableProgrammes.find(
    (admissionProgramme) => admissionProgramme._id === selectedProgrammeId,
  );

  // Request OTP
  const handleRequestOtp = async () => {
    setErrorMessage("");
    setMessage("");

    if (!selectedProgramme) {
      setErrorMessage("Please select an admission programme first.");
      setCurrentStep(1);
      return;
    }

    if (!email.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    try {
      setIsSendingOtp(true);
      const normalizedEmail = email.trim().toLowerCase();
      const response = await requestApplicationOtp({
        email: normalizedEmail,
      });

      if (!response.success) {
        throw new Error(response.message || "Unable to send OTP.");
      }

      setOtpSent(true);
      setMessage(
        response.message || "An OTP has been sent to your email address.",
      );
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async () => {
    setErrorMessage("");
    setMessage("");

    if (!otp.trim()) {
      setErrorMessage("Please enter the OTP sent to your email.");
      return;
    }

    try {
      setIsVerifyingOtp(true);

      const normalizedEmail = email.trim().toLowerCase();

      const response = await verifyApplicationOtp({
        email: normalizedEmail,
        otp: otp.trim(),
      });

      if (!response.success) {
        throw new Error(response.message || "OTP verification failed.");
      }

      // Retain the verified email for the application submission.
      setVerifiedEmail(normalizedEmail);
      setCurrentStep(3);
      setMessage(
        response.message ||
          "Email verified. Checking existing student records...",
      );
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const steps = [
    { number: 1, label: "Select Programme" },
    { number: 2, label: "Verify Email" },
    { number: 3, label: "Application Details" },
  ];

  // ============== APPLICATION FORM HANDLERS ==============

  const updateApplicationField = <K extends keyof ApplicationFormData>(
    field: K,
    value: ApplicationFormData[K],
  ) => {
    setApplicationForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updatePresentAddress = (address: ApplicationAddress) => {
    setApplicationForm((previous) => ({
      ...previous,
      presentAddress: address,
      permanentAddress: previous.isPermanentAddressSame
        ? { ...address }
        : previous.permanentAddress,
    }));
  };

  const handleSameAddressChange = (checked: boolean) => {
    setApplicationForm((previous) => ({
      ...previous,
      isPermanentAddressSame: checked,
      permanentAddress: checked
        ? { ...previous.presentAddress }
        : { ...emptyAddress },
    }));
  };

  const handleDocumentChange = (documentType: string, file: File | null) => {
    setApplicationDocuments((previous) => ({
      ...previous,
      [documentType]: file,
    }));
  };

  // ================ APPLICATION SUBMISSION HANDLERS ================

  const handleSubmitApplication = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setErrorMessage("");

    setMessage("");

    if (!selectedProgramme) {
      setErrorMessage("Please select an admission programme.");
      setCurrentStep(1);
      return;
    }

    if (!verifiedEmail || verifiedEmail !== email.trim().toLowerCase()) {
      setErrorMessage("Please verify your email address first.");
      setCurrentStep(2);
      return;
    }

    if (!photograph) {
      setErrorMessage("Please upload the student's photograph.");
      return;
    }

    const requiredDocuments = selectedProgramme.requiredDocuments || [];

    for (const requirement of requiredDocuments) {
      const file = applicationDocuments[requirement.documentType];

      if (requirement.isRequired && !file) {
        setErrorMessage(`${requirement.label} is required.`);
        return;
      }

      if (file) {
        if (!requirement.allowedMimeTypes.includes(file.type)) {
          setErrorMessage(`Invalid file format for ${requirement.label}.`);
          return;
        }

        if (file.size > requirement.maxSizeInMB * 1024 * 1024) {
          setErrorMessage(
            `${requirement.label} must not exceed ${requirement.maxSizeInMB} MB.`,
          );
          return;
        }
      }
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(photograph.type)) {
      setErrorMessage("Photograph must be JPG, PNG or WebP.");
      return;
    }

    if (photograph.size > 5 * 1024 * 1024) {
      setErrorMessage("Photograph must not exceed 5 MB.");
      return;
    }

    try {
      setIsSubmitting(true);

      const formData = new FormData();

      const selectedDocuments = requiredDocuments.filter(
        (requirement) => applicationDocuments[requirement.documentType],
      );

      const applicationData = {
        admissionProgramme: selectedProgrammeId,
        name: applicationForm.name.trim(),
        dateOfBirth: applicationForm.dateOfBirth,
        gender: applicationForm.gender,
        studentEmail: verifiedEmail,
        ...(existingStudentId ? { studentId: existingStudentId } : {}),

        fatherName: applicationForm.fatherName.trim(),
        fatherOccupation: applicationForm.fatherOccupation.trim(),
        fatherNationalId: applicationForm.fatherNationalId.trim(),

        motherName: applicationForm.motherName.trim(),
        motherOccupation: applicationForm.motherOccupation.trim(),
        guardianMobile: applicationForm.guardianMobile.trim(),

        ...(applicationForm.yearlyFamilyIncome !== ""
          ? { yearlyFamilyIncome: Number(applicationForm.yearlyFamilyIncome) }
          : {}),

        presentAddress: applicationForm.presentAddress,
        permanentAddress: applicationForm.permanentAddress,
        isPermanentAddressSame: applicationForm.isPermanentAddressSame,

        previousInstitution: applicationForm.previousInstitution.trim(),
        previousClass: applicationForm.previousClass.trim(),

        ...(applicationForm.previousRoll.trim()
          ? { previousRoll: applicationForm.previousRoll.trim() }
          : {}),

        ...(applicationForm.previousRegistrationNumber.trim()
          ? {
              previousRegistrationNumber:
                applicationForm.previousRegistrationNumber.trim(),
            }
          : {}),

        ...(applicationForm.previousGPA !== ""
          ? { previousGPA: Number(applicationForm.previousGPA) }
          : {}),

        documentTypes: selectedDocuments.map(
          (requirement) => requirement.documentType,
        ),
      };

      // All textual application data goes into ONE JSON field.
      formData.append("data", JSON.stringify(applicationData));

      // Photograph is uploaded separately.
      formData.append("photograph", photograph);

      // Supporting documents retain the same order as documentTypes.
      selectedDocuments.forEach((requirement) => {
        const file = applicationDocuments[requirement.documentType];

        if (file) {
          formData.append("documents", file);
        }
      });

      const response = await createStudentApplication(formData);

      if (!response.success) {
        throw new Error(response.message || "Application submission failed.");
      }

      setSubmittedApplicationNumber(response.data?.applicationNumber ?? null);

      setIsApplicationSubmitted(true);

      setCurrentStep(3);

      setMessage(
        `Application submitted successfully. Application number: ${
          response.data?.applicationNumber || "Please check your confirmation."
        }`,
      );
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PublicPageContainer>
      <PublicPageHeader
        title="Student Application Portal"
        breadcrumbs={[{ label: "HOME", href: "/" }, { label: "APPLY NOW" }]}
        description="Apply for admission. Before applying, please read the admission-related information carefully. All relevant information is available on our website."
        actions={
          <Button href="/" size="sm" variant="emerald">
            <LucideIcon.Home size={20} /> GO HOME
          </Button>
        }
      />

      <QueryStateHandler
        isLoading={isLoading}
        isPending={isPending}
        isError={isError}
        error={error}
        loadingMessage="Loading student or public admission programme..."
      >
        <div className="mx-auto max-w-7xl space-y-8 lg:px-0 px-4">
          {/* Application Progress */}
          <div className="grid lg:grid-cols-3 grid-cols-1 gap-3">
            {steps.map((step) => {
              // const active = currentStep === step.number;
              // const completed = currentStep > step.number;
              const active =
                !isApplicationSubmitted && currentStep === step.number;

              const completed =
                isApplicationSubmitted || currentStep > step.number;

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

          {/* Selected Programme Summary */}
          {selectedProgramme && (
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Selected Admission Programme
              </p>

              <h3 className="mt-1 font-bold text-primary">
                {selectedProgramme.academicProgramme.name} —{" "}
                {selectedProgramme.academicSession}
              </h3>
            </div>
          )}

          {/* Stage 1: Programme Selection */}
          {currentStep === 1 && (
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
              <h2 className="text-xl font-bold text-gray-800">
                Select Admission Programme
              </h2>

              <p className="mt-2 text-sm text-gray-600">
                Choose the programme and academic session for which you want to
                apply.
              </p>

              {isLoading && (
                <div className="py-12 text-center text-sm text-gray-500">
                  Loading admission programmes...
                </div>
              )}

              {isError && (
                <div className="mt-6 rounded-lg bg-red-50 p-5 text-sm text-red-700">
                  {getErrorMessage(error)}
                </div>
              )}

              {!isLoading && !isError && availableProgrammes.length === 0 && (
                <div className="mt-6 rounded-lg border border-dashed p-10 text-center">
                  <h3 className="font-semibold text-gray-700">
                    No Admission Programmes Available
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Please check again later.
                  </p>
                </div>
              )}

              {!isLoading && !isError && availableProgrammes.length > 0 && (
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {availableProgrammes.map((programme) => {
                    const isSelected = selectedProgrammeId === programme._id;

                    return (
                      <button
                        type="button"
                        key={programme._id}
                        onClick={() => setSelectedProgrammeId(programme._id)}
                        className={`rounded-lg border p-5 text-left transition cursor-pointer ${
                          isSelected
                            ? "border-primary bg-primary/5 ring-1 ring-primary cursor-pointer"
                            : "border-gray-200 hover:border-primary/50 cursor-pointer"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-gray-800">
                              {programme.academicProgramme.name}
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                              {programme.academicProgramme.level} · Session{" "}
                              {programme.academicSession}
                            </p>
                          </div>

                          <span className="rounded-full hover:border-green-300">
                            {isSelected ? (
                              <span className="bg-primary text-white rounded-full px-3 py-1 text-xs font-semibold shadow-2xl">
                                SELECTED{" "}
                              </span>
                            ) : (
                              <span className="bg-green-50 rounded-full text-green-700 border border-green-300 px-3 py-1 text-xs font-semibold   shadow-2xl">
                                OPEN
                              </span>
                            )}
                          </span>
                        </div>

                        {programme.academicProgramme.description && (
                          <p className="mt-3 text-sm text-gray-600">
                            {programme.academicProgramme.description}
                          </p>
                        )}

                        <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 text-sm text-gray-500">
                          <p>
                            Programme Code: {programme.academicProgramme.code}
                          </p>

                          <p>
                            Application Period:{" "}
                            {FormatDate(programme.applicationStartDate)} –{" "}
                            {FormatDate(programme.applicationEndDate)}
                          </p>

                          <p>
                            Required Documents:{" "}
                            {programme.requiredDocuments.length}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {errorMessage && (
                <p className="mt-4 text-sm text-red-600">{errorMessage}</p>
              )}

              <div className="mt-8 flex justify-end">
                <Button
                  type="button"
                  size="lg"
                  variant="primary"
                  disabled={!selectedProgramme}
                  onClick={() => {
                    setErrorMessage("");
                    setCurrentStep(2);
                  }}
                >
                  <LucideIcon.MailPlus size={20} /> Continue to Email
                  Verification →
                </Button>
              </div>
            </section>
          )}

          {/* Stage 2: Email Verification */}
          {currentStep === 2 && (
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
              <h2 className="text-xl font-bold text-gray-800">
                Verify Your Email Address
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Enter a valid email address. We will send you a one-time
                password (OTP) to verify your email before you complete the
                application.
              </p>

              <div className="mt-8 max-w-xl space-y-5">
                {/* Email Input */}
                <div>
                  <label
                    htmlFor="application-email"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Email Address
                  </label>

                  <Input
                    id="application-email"
                    type="email"
                    value={email}
                    icon={LucideIcon.MailPlus}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setOtpSent(false);
                      setOtp("");
                      setErrorMessage("");
                      setMessage("");
                    }}
                    disabled={otpSent || isSendingOtp || isVerifyingOtp}
                    placeholder="Enter your email address"
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-gray-100"
                  />
                </div>

                {/* Request OTP */}
                {!otpSent && (
                  <Button
                    type="button"
                    size="lg"
                    variant="primary"
                    onClick={handleRequestOtp}
                    disabled={isSendingOtp || !email.trim()}
                  >
                    {isSendingOtp ? (
                      <LucideIcon.Loader size={20} className="animate-spin" />
                    ) : (
                      <LucideIcon.RotateCcwKey size={20} />
                    )}

                    {isSendingOtp ? "Sending OTP..." : "Send OTP"}
                  </Button>
                )}

                {/* OTP Input */}
                {otpSent && (
                  <>
                    <div>
                      <label
                        htmlFor="application-otp"
                        className="mb-2 block text-sm font-medium text-gray-700"
                      >
                        Enter OTP
                      </label>

                      <input
                        id="application-otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        value={otp}
                        onChange={(event) =>
                          setOtp(event.target.value.replace(/\D/g, ""))
                        }
                        placeholder="Enter the OTP received by email"
                        maxLength={6}
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm tracking-widest outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <Button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={isVerifyingOtp || !otp.trim()}
                        className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isVerifyingOtp ? (
                          <LucideIcon.Loader
                            size={20}
                            className="animate-spin"
                          />
                        ) : (
                          <LucideIcon.CheckCircle2Icon size={20} />
                        )}
                        {isVerifyingOtp ? "Verifying..." : "Verify Email"}
                      </Button>

                      <Button
                        type="button"
                        size="lg"
                        variant="primary"
                        onClick={() => {
                          setOtpSent(false);
                          setOtp("");
                          setMessage("");
                          setErrorMessage("");
                        }}
                        disabled={isVerifyingOtp}
                        className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        Change Email
                      </Button>
                    </div>
                  </>
                )}

                {message && (
                  <p className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
                    {message}
                  </p>
                )}

                {errorMessage && (
                  <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                    {errorMessage}
                  </p>
                )}
              </div>

              <div className="mt-8 border-t border-gray-100 pt-5">
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    setCurrentStep(1);
                    setErrorMessage("");
                    setMessage("");
                  }}
                >
                  <LucideIcon.ArrowBigLeft size={20} /> Back to Programme
                  Selection
                </Button>
              </div>
            </section>
          )}

          {/* Stage 3: Application Details */}
          {currentStep === 3 && (
            <>
              {isApplicationSubmitted ? (
                <section className="mx-auto max-w-3xl rounded-xl border border-green-200 bg-white p-8 text-center shadow-sm md:p-12">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
                    <LucideIcon.CheckCircle2Icon
                      size={44}
                      className="text-green-600"
                    />
                  </div>

                  <h2 className="mt-6 text-2xl font-bold text-green-700">
                    Application Submitted Successfully!
                  </h2>

                  <p className="mt-3 text-gray-600">
                    Your admission application has been received successfully.
                  </p>

                  {submittedApplicationNumber && (
                    <div className="mx-auto mt-6 max-w-md rounded-lg bg-green-50 p-5">
                      <p className="text-sm text-gray-600">
                        Your Application Number
                      </p>

                      <p className="mt-2 text-xl font-bold text-green-800">
                        {submittedApplicationNumber}
                      </p>
                    </div>
                  )}

                  <p className="mt-6 text-sm leading-6 text-gray-600">
                    Please keep your application number and registered email
                    address for checking your admission application status.
                  </p>

                  <p className="mt-4 font-semibold text-gray-700">
                    Thank you for applying.
                  </p>
                </section>
              ) : !isStudentLookupComplete ? (
                <div className="rounded-xl border bg-white p-10 text-center">
                  <LucideIcon.Loader
                    size={28}
                    className="mx-auto animate-spin"
                  />
                  <p className="mt-3 text-gray-600">
                    Checking existing student records...
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitApplication} className="space-y-6">
                  <section className="rounded-xl border border-gray-200 bg-white p-6 space-y-4 shadow-sm md:p-8">
                    <div className="lg:flex items-center gap-x-4">
                      <div className="lg:justify-start justify-center flex">
                        {existingPhotoUrl ? (
                          <img
                            src={existingPhotoUrl}
                            alt="Student photo"
                            className="lg:h-28 lg:w-28 h-32 w-32 object-over rounded-full bg-gray-200 p-1 shadow "
                          />
                        ) : (
                          <LucideIcon.User size={36} />
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <h2 className="text-xl font-bold text-gray-800">
                          Student Application Details
                        </h2>
                        <h2 className="flex items-center gap-x-2 text-lg font-extrabold text-gray-800">
                          <LucideIcon.UserCircle size={20} />
                          {existingStudentName ?? ""}
                        </h2>
                        <p className="flex items-center gap-x-2 text-sm font-bold text-gray-800">
                          <LucideIcon.ListOrderedIcon size={16} />{" "}
                          {existingStudentId ?? ""}
                        </p>
                        <p className="mt-2 text-sm text-gray-600">
                          Complete the following information carefully.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 rounded-lg bg-green-50 p-4">
                      <p className="text-sm font-semibold text-green-800">
                        Verified email: {verifiedEmail}
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        Programme: {selectedProgramme?.academicProgramme.name} —{" "}
                        {selectedProgramme?.academicSession}
                      </p>
                    </div>
                  </section>

                  {/* Student Information */}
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
                          onChange={(e) =>
                            updateApplicationField("name", e.target.value)
                          }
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
                            updateApplicationField(
                              "dateOfBirth",
                              e.target.value,
                            )
                          }
                          required
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium">
                          Gender *
                        </label>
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

                      <div>
                        <label className="mb-2 block text-sm font-medium">
                          Photograph *
                        </label>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                          onChange={(e) =>
                            setPhotograph(e.target.files?.[0] || null)
                          }
                          required
                        />
                        <p className="mt-1 text-xs text-gray-500">
                          JPG, PNG or WebP. Maximum 5 MB.
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* Father's Information */}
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
                            updateApplicationField(
                              "fatherOccupation",
                              e.target.value,
                            )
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
                            updateApplicationField(
                              "fatherNationalId",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </div>
                  </section>

                  {/* Mother's Information */}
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
                            updateApplicationField(
                              "motherOccupation",
                              e.target.value,
                            )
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
                            updateApplicationField(
                              "guardianMobile",
                              e.target.value,
                            )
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
                            updateApplicationField(
                              "yearlyFamilyIncome",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </div>
                  </section>

                  {/* Address */}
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
                        onChange={(e) =>
                          handleSameAddressChange(e.target.checked)
                        }
                      />
                      Permanent address is the same as present address.
                    </label>

                    <h4 className="mb-4 font-semibold text-gray-700">
                      Permanent Address
                    </h4>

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

                  {/* Previous Academic Information */}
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
                            updateApplicationField(
                              "previousInstitution",
                              e.target.value,
                            )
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
                            updateApplicationField(
                              "previousClass",
                              e.target.value,
                            )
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
                            updateApplicationField(
                              "previousRoll",
                              e.target.value,
                            )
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
                            updateApplicationField(
                              "previousGPA",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </div>
                  </section>

                  {/* Dynamic Documents */}
                  <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h3 className="mb-5 border-b border-gray-300 pb-3 text-lg font-semibold">
                      6. Required Documents
                    </h3>

                    <div className="space-y-5">
                      {selectedProgramme?.requiredDocuments.map(
                        (requirement) => (
                          <div key={requirement._id}>
                            <label className="mb-2 block text-sm font-medium">
                              {requirement.label}
                              {requirement.isRequired ? " *" : " (Optional)"}
                            </label>

                            <input
                              type="file"
                              accept={requirement.allowedMimeTypes.join(",")}
                              required={requirement.isRequired}
                              onChange={(e) =>
                                handleDocumentChange(
                                  requirement.documentType,
                                  e.target.files?.[0] || null,
                                )
                              }
                              className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                            />

                            <p className="mt-1 text-xs text-gray-500">
                              Maximum size: {requirement.maxSizeInMB} MB.
                              Accepted formats:{" "}
                              {requirement.allowedMimeTypes.join(", ")}.
                            </p>
                          </div>
                        ),
                      )}
                    </div>
                  </section>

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

                  <div className="flex flex-wrap justify-between gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => setCurrentStep(2)}
                    >
                      <LucideIcon.ArrowBigLeft size={20} />
                      Back to Email Verification
                    </Button>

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
                      {isSubmitting ? "Submitting..." : "Submit Application"}
                    </Button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </QueryStateHandler>
    </PublicPageContainer>
  );
};

export default StudentApplicationPage;
