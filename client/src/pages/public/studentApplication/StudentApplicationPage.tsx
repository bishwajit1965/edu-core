import { useState } from "react";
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
  requestApplicationOtp,
  verifyApplicationOtp,
} from "../../../features/publicApiServices/studentApplicationPublicApiService/studentApplicationPublicApiService.js";
import Input from "../../../components/ui/Input.js";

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

  console.log("PUBLIC PROGRAMMES", publicAdmissionProgrammes);
  console.log("SELECTED PROGRAMME ID", selectedProgrammeId);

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

      const response = await requestApplicationOtp({
        email: email.trim().toLowerCase(),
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

      const response = await verifyApplicationOtp({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      if (!response.success) {
        throw new Error(response.message || "OTP verification failed.");
      }

      // Retain the verified email for the application submission.
      setVerifiedEmail(email.trim().toLowerCase());
      setCurrentStep(3);
      setMessage(response.message || "Email verified successfully.");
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

  return (
    <PublicPageContainer>
      <PublicPageHeader
        title="Student Application Portal"
        breadcrumbs={[{ label: "HOME", href: "/" }, { label: "APPLY NOW" }]}
        description="Apply for admission. Before applying, please read the admission-related information carefully. All relevant information is available on our website."
        actions={
          <Button href="/" size="sm" variant="primary">
            <LucideIcon.Home size={20} /> GO HOME
          </Button>
        }
      />

      <QueryStateHandler
        isLoading={isLoading}
        isPending={isPending}
        isError={isError}
        error={error}
        loadingMessage="Loading permissions..."
      >
        <div className="mx-auto max-w-7xl space-y-8 lg:px-0 px-4">
          {/* Application Progress */}
          <div className="grid lg:grid-cols-3 grid-cols-1 gap-3">
            {steps.map((step) => {
              const active = currentStep === step.number;
              const completed = currentStep > step.number;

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

          {/* Stage 3: Email Verified */}
          {currentStep === 3 && (
            <section className="rounded-xl border border-green-200 bg-white p-6 shadow-sm md:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <LucideIcon.CheckCircle size={28} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Email Verified Successfully
                  </h2>
                  <p className="text-sm text-green-700">
                    Your email address has been verified.
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-lg bg-gray-50 p-5">
                <p className="text-sm text-gray-500">Verified Email Address</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {verifiedEmail}
                </p>

                <p className="mt-4 text-sm text-gray-500">
                  Admission Programme
                </p>
                <p className="mt-1 font-semibold text-gray-800">
                  {selectedProgramme?.academicProgramme.name} —{" "}
                  {selectedProgramme?.academicSession}
                </p>
              </div>

              <p className="mt-6 text-sm text-gray-600">
                Email verification is complete. The next stage will collect your
                personal information, guardian details, address, photograph, and
                required documents.
              </p>
            </section>
          )}
        </div>
      </QueryStateHandler>
    </PublicPageContainer>
  );
};

export default StudentApplicationPage;
