import { ArrowLeft, GraduationCapIcon, Home } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import PublicPageHeader from "../../../components/public/PublicPageHeader";
import Button from "../../../components/ui/Button";
import { PUBLIC_API_KEY_CONSTANTS } from "../../../globalApiConstantKeyHub/publicApiKeyConstants";
import { useApiQuery } from "../../../hooks/apiQuery/useApiQuery";
import { getPublicAdmissionInstructions } from "../../../features/admissionInstructionsApiService/admissionInstructionsApiService";
import QueryStateHandler from "../../../components/ui/QueryStateHandler";
import Select from "../../../components/ui/Select";
import { useEffect } from "react";
import AdmissionIntro from "./components/AdmissionIntro";
import AdmissionSectionCard from "./components/AdmissionSectionCard";
import AdmissionSections from "./components/AdmissionSections";
import AdmissionFAQs from "./components/AdmissionFAQs";
import AdmissionAttachments from "./components/AdmissionAttachments";

const academicSessions = [
  { label: "Select Academic Session", value: "" },
  { label: "2030-2031", value: "2030-2031" },
  { label: "2029-2030", value: "2029-2030" },
  { label: "2028-2029", value: "2028-2029" },
  { label: "2027-2028", value: "2027-2028" },
  { label: "2026-2027", value: "2026-2027", default: true },
  { label: "2025-2026", value: "2025-2026" },
];

const defaultAcademicSession = academicSessions.find(
  (session) => session.default,
)?.value;

const AdmissionInformation = () => {
  const { academicSession } = useParams<{ academicSession: string }>();
  const navigate = useNavigate();

  const {
    data: admissionInstructions,
    isLoading,
    isPending,
    isError,
    error,
  } = useApiQuery({
    key: [
      ...PUBLIC_API_KEY_CONSTANTS.ADMISSION_INSTRUCTIONS,
      academicSession ?? "",
    ],
    queryFn: () => getPublicAdmissionInstructions(academicSession ?? ""),
    enabled: Boolean(academicSession),
  });

  useEffect(() => {
    if (!academicSession && defaultAcademicSession) {
      // Redirect to the default academic session if none is selected
      navigate(`/admission-info/${defaultAcademicSession}`);
    }
  }, [academicSession, navigate]);

  console.log("ACADEMIC INSTRUCTIONS", admissionInstructions);

  const handleAcademicSessionChange = (value: string) => {
    if (value) {
      navigate(`/admission-info/${value}`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl lg:px-0 px-4 py-6">
      {!academicSession ? (
        <div className="mx-auto max-w-7xl px-5 py-12">
          <p>
            Please select an academic session to view admission instructions.
          </p>
        </div>
      ) : (
        <QueryStateHandler
          isLoading={isLoading}
          isPending={isPending}
          isError={isError}
          error={error}
          loadingMessage="Loading admission instructions..."
          errorMessage={`No admission instructions have been published for academic session ${academicSession}.`}
          notFoundContent={
            <div className="mx-auto flex min-h-100 max-w-3xl flex-col items-center justify-center px-5 text-center">
              <GraduationCapIcon size={48} className="mb-5 text-amber-600" />

              <h2 className="text-2xl font-bold text-gray-800">
                No Admission Instructions Available
              </h2>

              <p className="mt-3 text-gray-600">
                No admission instructions have been published for academic
                session {academicSession}.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button variant="outline" onClick={() => navigate(-1)}>
                  <ArrowLeft size={17} /> Go Back
                </Button>

                <Button href="/">
                  <Home size={17} /> Go Home
                </Button>
              </div>
            </div>
          }
        >
          <PublicPageHeader
            title="ADMISSION INSTRUCTIONS"
            slogan="ADMISSION RELATED DETAILED INSTRUCTIONS THAT YOU NEED"
            icon={<GraduationCapIcon size={32} />}
            breadcrumbs={[
              { label: "HOME", href: "/" },
              { label: "ADMISSION INSTRUCTIONS" },
            ]}
            description="Explore memorable moments, events, activities, and achievements
                  from our institution."
            specialLabel="Academic Session:"
            specialData={academicSession}
            actions={
              <div>
                <Button size="xs" variant="teal" href="/">
                  <Home size={18} /> Go Home
                </Button>
              </div>
            }
          />
          <div className="space-y-6">
            {/* SELECT ACADEMIC SESSION */}
            <div className="space-y-6 py-4">
              <Select
                label="Select Academic Session"
                options={academicSessions.map((session) => ({
                  label: session.label,
                  value: session.value,
                }))}
                value={academicSession ?? ""}
                onChange={(event) =>
                  handleAcademicSessionChange(event.target.value)
                }
              />
            </div>
            {!admissionInstructions ? (
              <>
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-6 py-10 text-center">
                  <GraduationCapIcon
                    size={40}
                    className="mx-auto mb-4 text-amber-600"
                  />

                  <h2 className="text-xl font-semibold text-gray-800">
                    No Admission Instructions Available
                  </h2>

                  <p className="mt-2 text-gray-600">
                    Admission instructions have not been published for the
                    academic session {academicSession}.
                  </p>
                </div>
              </>
            ) : (
              <>
                {/* ADMISSION INTRO */}
                <div className="">
                  <AdmissionIntro
                    title={
                      admissionInstructions.title ?? "Admission Instructions"
                    }
                    academicSession={
                      admissionInstructions.academicSession ?? ""
                    }
                    introduction={admissionInstructions.introduction ?? ""}
                    publishedAt={admissionInstructions.publishedAt ?? ""}
                  />
                </div>

                {/* ADMISSION SECTION CARD */}
                <div className="">
                  <AdmissionSectionCard
                    title={
                      admissionInstructions.title ?? "Admission Instructions"
                    }
                    content={admissionInstructions.introduction ?? ""}
                    attachments={admissionInstructions.attachments}
                    index={0}
                  />
                </div>

                {/* ADMISSION SECTIONS */}
                <div className="">
                  <AdmissionSections
                    sections={(admissionInstructions?.sections ?? []).map(
                      (section, index) => ({
                        ...section,
                        _id: section._id ?? `section-${index}`,
                      }),
                    )}
                  />
                </div>

                {/* ADMISSION FAQS */}
                <div className="">
                  <AdmissionFAQs
                    faqs={(admissionInstructions.faqs ?? []).map(
                      (faq, index) => ({
                        ...faq,
                        _id: faq._id ?? `faq-${index}`,
                      }),
                    )}
                  />
                </div>

                {/* ADMISSION ATTACHMENTS */}
                <div className="">
                  <AdmissionAttachments
                    attachments={admissionInstructions.attachments ?? []}
                  />
                </div>
              </>
            )}
          </div>
        </QueryStateHandler>
      )}
    </div>
  );
};

export default AdmissionInformation;
