import { useMemo, useState, type ReactNode } from "react";
import { ADMIN_QUERY_KEY_CONSTANTS } from "../../../../../components/apiKeyConstants/adminApiKeyConstants/adminQueryKeyConstants.js";
import Button from "../../../../../components/ui/Button";
import { LucideIcon } from "../../../../../components/ui/LucideIcons";
import PageHeader from "../../../../../components/ui/PageHeader";
import QueryStateHandler from "../../../../../components/ui/QueryStateHandler";
// import {
//   getAllStudentApplications,
//   type IStudentApplication,
// } from "../../../../../features/studentApplicationApiservice/studentApplicationApiService.js";
import { useApiQuery } from "../../../../../hooks/apiQuery/useApiQuery";
import type { DataTableColumn } from "../../../../../components/ui/DataTable";
import Card from "../../../../../components/ui/Card";
import DataTable from "../../../../../components/ui/DataTable";
import { ClipboardCheck, Eye } from "lucide-react";
import Modal from "../../../../../components/ui/Modal";
import {
  CalendarDays,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  UserRound,
  Users,
} from "lucide-react";
import ReviewStudentApplicationModal from "../components/ReviewStudentApplicationModal.js";
import {
  getAllStudentApplications,
  type IStudentApplication,
} from "../../../../../features/admission/studentApplicationApiService.js";

const formatDate = (value?: string | Date) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
};

const formatValue = (value?: string | number | null) =>
  value === undefined || value === null || value === "" ? "—" : String(value);

const statusStyles: Record<string, string> = {
  SUBMITTED: "bg-info/10 text-info border border-green-300",
  UNDER_REVIEW: "bg-warning/10 text-warning border border-warning",
  CORRECTION_REQUIRED: "bg-error/10 text-error border border-pink-300",
  RESUBMITTED: "bg-info/10 text-info border border-blue-300",
  APPROVED: "bg-success/10 text-success border border-green-300",
  REJECTED: "bg-error/10 text-error border border-error",
};

const Section = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section className="rounded-xl border border-gray-300 border-border bg-card p-4 space-y-4 shadow">
    <div className="flex items-center gap-2 border-b border-gray-300 border-border pb-3">
      <span className="text-primary">{icon}</span>
      <h3 className="font-semibold text-sm">{title}</h3>
    </div>
    {children}
  </section>
);

const InfoItem = ({
  label,
  value,
  icon,
}: {
  label: string;
  value?: string | number | null;
  icon?: ReactNode;
}) => (
  <div className="min-w-0 space-y-1">
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="text-sm font-medium wrap-break-word flex items-center gap-x-1.5">
      {formatValue(value)} <span className="font-extrabold">{icon}</span>
    </p>
  </div>
);

const DocumentRow = ({
  document,
}: {
  document: NonNullable<IStudentApplication["photo"]>;
}) => (
  <div className="lg:flex grid flex-wrap items-center gap-3 rounded-lg border border-gray-300 border-border p-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
      <FileText size={19} className="text-muted-foreground" />
    </div>

    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-medium">{document.label}</p>
      <p className="text-xs text-muted-foreground">
        {document.documentType.replaceAll("_", " ")}
        {document.format ? ` · ${document.format.toUpperCase()}` : ""}
      </p>
    </div>

    <div className="flex items-center gap-2">
      <a
        href={document.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-md border border-gray-300 border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
      >
        <ExternalLink size={14} />
        View
      </a>
      <a
        href={document.url}
        download={document.label}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-md border border-gray-300 border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
      >
        <Download size={14} />
        Download
      </a>
    </div>
  </div>
);

const AddressCard = ({
  title,
  address,
}: {
  title: string;
  address: IStudentApplication["presentAddress"];
}) => (
  <div className="rounded-lg bg-muted/40 p-3 space-y-2">
    <p className="text-sm font-semibold">{title}</p>
    <div className="grid grid-cols-2 gap-3">
      <InfoItem label="Village" value={address?.village} />
      <InfoItem label="Post Office" value={address?.postOffice} />
      <InfoItem label="Post Code" value={address?.postCode} />
      <InfoItem label="Upazila" value={address?.upazila} />
      <InfoItem label="District" value={address?.district} />
    </div>
  </div>
);

const StudentApplicationManagementPage = () => {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] =
    useState<IStudentApplication | null>(null);
  const [searchValue, setSearchValue] = useState("");

  const application = selectedApplication ?? null;

  const admissionProgramme =
    typeof application?.admissionProgramme === "object" &&
    application.admissionProgramme !== null
      ? application.admissionProgramme
      : undefined;
  const academicProgramme =
    typeof admissionProgramme?.academicProgramme === "object" &&
    admissionProgramme.academicProgramme !== null
      ? admissionProgramme.academicProgramme
      : undefined;
  const documents = (application?.documents ?? []).filter(
    (document) => document.documentType !== "PHOTO",
  );
  const {
    data: studentApplications,
    isLoading,
    isPending,
    isError,
    error,
  } = useApiQuery({
    key: [...ADMIN_QUERY_KEY_CONSTANTS.ADMISSION_PROGRAMME],
    queryFn: getAllStudentApplications,
  });

  const applications = useMemo(
    () =>
      Array.isArray(studentApplications?.applications)
        ? studentApplications.applications
        : [],
    [studentApplications],
  );

  const applicationCount = Array.isArray(studentApplications?.applications)
    ? studentApplications?.applications?.length
    : 0;
  console.log("STUDENT APPLICATIONS", studentApplications);
  console.log("APPLICATIONS", applications);

  // =============== HANDLERS ===================

  const handleViewApplication = (applicationId: string) => {
    const application = applications.find((item) => item._id === applicationId);

    if (!application) return;

    setSelectedApplication(application);
    setIsOpenModal(true);
  };

  const handleCloseRoleModal = () => {
    setSelectedApplication(null);
    setIsOpenModal(false);
  };

  const handleReviewApplication = (application: IStudentApplication) => {
    setSelectedApplication(application);
    setIsReviewModalOpen(true);
  };

  // =============== DATA TABLE RELATED CONFIGURATIONS ================

  // Filtered applications for data table
  const filteredApplications = useMemo(() => {
    const search = searchValue.toLowerCase();
    if (!search) return applications;

    return applications.filter((application: IStudentApplication) => {
      const admissionProgramme = application.admissionProgramme;
      const academicProgramme =
        typeof admissionProgramme === "object" && admissionProgramme !== null
          ? admissionProgramme.academicProgramme
          : undefined;

      const academicProgrammeName =
        typeof academicProgramme === "object" && academicProgramme !== null
          ? academicProgramme.name
          : academicProgramme;

      return [
        application.name,
        application.applicationNumber,
        academicProgrammeName,
        application.guardianMobile,
        application.createdAt,
        application.status,
      ].some((value) => value?.toLowerCase().includes(search));
    });
  }, [applications, searchValue]);

  // Data table columns
  const columns = useMemo<DataTableColumn<IStudentApplication>[]>(
    () => [
      {
        header: "Application No",
        accessorKey: "applicationNumber",
        sortable: true,
      },
      {
        header: "Name",
        accessorKey: "name",
        sortable: true,
      },
      {
        header: "Admission Programme",
        cell: (application) => {
          const admissionProgramme = application?.admissionProgramme;
          const academicProgramme =
            typeof admissionProgramme === "object" &&
            admissionProgramme !== null
              ? admissionProgramme.academicProgramme
              : undefined;

          return typeof academicProgramme === "object" &&
            academicProgramme !== null
            ? academicProgramme.name
            : academicProgramme || "N/A";
        },
      },
      {
        header: "Cell-Phone",
        cell: (application) => application.guardianMobile || "N/A",
      },
      {
        header: "Status",
        cell: (application) => {
          const statusStyles: Record<string, string> = {
            SUBMITTED: "bg-info/10 text-info",
            UNDER_REVIEW: "bg-warning/10 text-warning",
            CORRECTION_REQUIRED: "bg-error/10 text-error",
            RESUBMITTED: "bg-info/10 text-info",
            APPROVED: "bg-success/10 text-success",
            REJECTED: "bg-error/10 text-error",
          };

          return (
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                statusStyles[application.status] ??
                "bg-muted text-muted-foreground"
              }`}
            >
              {application.status.replaceAll("_", " ")}
            </span>
          );
        },
      },
      {
        header: "Applied On",
        cell: (permission) =>
          permission.createdAt
            ? new Date(permission.createdAt).toLocaleDateString()
            : "N/A",
      },
    ],
    [],
  );

  return (
    <QueryStateHandler
      isLoading={isLoading}
      isPending={isPending}
      isError={isError}
      error={error}
      loadingMessage="Loading student applications..."
    >
      <div className="space-y-4">
        <PageHeader
          subject="Applications"
          dataLength={applicationCount}
          description="Students applications."
          actions={
            <div className="lg:flex flex-wrap items-center gap-2">
              {/* Button will go here */}
            </div>
          }
        />
        <div>
          <Card>
            <DataTable
              data={filteredApplications}
              columns={columns}
              getRowId={(permission) => permission._id}
              searchValue={searchValue}
              onSearchChange={setSearchValue}
              onSearchClear={() => setSearchValue("")}
              searchPlaceholder="Search applications..."
              labelText="Number of applications displayed:"
              emptyMessage="No applications found."
              icon={<LucideIcon.List size={19} />}
              dataLength={applications?.length ?? 0}
              actions={(application) => (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleViewApplication(application._id)}
                  >
                    <Eye size={16} />
                    View
                  </Button>

                  <Button
                    size="sm"
                    onClick={() => handleReviewApplication(application)}
                    disabled={
                      application.status === "APPROVED" ||
                      application.status === "REJECTED" ||
                      application.status === "CORRECTION_REQUIRED"
                    }
                  >
                    <ClipboardCheck size={16} />
                    Review
                  </Button>
                </>
              )}
            />
          </Card>

          {/* VIEW STUDENT APPLICATION DETAIL MODAL  */}

          <Modal
            isOpen={isOpenModal}
            onClose={handleCloseRoleModal}
            title={
              selectedApplication
                ? "View Student Application Details"
                : "Review Application"
            }
            className="lg:min-w-4xl w-full !important"
          >
            {application && (
              <div className="" onClick={handleCloseRoleModal}>
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="application-modal-title"
                  className="flex max-h-[94vh] w-full lg:max-w-5xl flex-col overflow-hidden rounded-2xl border border-gray-300 border-border bg-background shadow-2xl"
                  onClick={(event) => event.stopPropagation()}
                >
                  {/* HEADER */}
                  <div className="shrink-0 border-b border-gray-300 border-border bg-muted/30 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2
                          id="application-modal-title"
                          className="text-lg font-bold sm:text-xl"
                        >
                          Student Application Details
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Complete admission application information
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-300 border-border bg-muted">
                        {application.photo?.url ? (
                          <img
                            src={application.photo.url}
                            alt={application.name}
                            className="h-full w-full object-cover "
                          />
                        ) : (
                          <UserRound
                            size={32}
                            className="text-muted-foreground"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="text-lg font-bold">
                          {application.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Application No: {application.applicationNumber}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {academicProgramme?.name ?? "Admission Programme"}
                          {admissionProgramme?.academicSession
                            ? ` · Session ${admissionProgramme.academicSession}`
                            : ""}
                        </p>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusStyles[application.status] ??
                          "bg-muted text-muted-foreground"
                        }`}
                      >
                        {application.status.replaceAll("_", " ")}
                      </span>
                    </div>
                  </div>

                  {/* SCROLLABLE BODY */}
                  <div className="flex-1 space-y-4 overflow-y-auto p-3 sm:p-5">
                    {/* PERSONAL INFORMATION */}
                    <Section
                      title="Personal Information"
                      icon={<UserRound size={18} />}
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <InfoItem
                          label="Student Name"
                          value={application.name}
                        />
                        <InfoItem
                          label="Date of Birth"
                          value={formatDate(application.dateOfBirth)}
                        />
                        <InfoItem label="Gender" value={application.gender} />
                        <InfoItem
                          label="Email"
                          value={application.studentEmail}
                        />
                        <InfoItem
                          label="Email Verification"
                          value={
                            application.emailVerified
                              ? "Verified"
                              : "Not verified"
                          }
                        />
                        <InfoItem
                          label="Application Date"
                          value={formatDate(application.createdAt)}
                        />
                      </div>
                    </Section>

                    {/* PARENTS AND GUARDIAN */}
                    <Section
                      title="Parents & Guardian Information"
                      icon={<Users size={18} />}
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <InfoItem
                          label="Father's Name"
                          value={application.fatherName}
                        />
                        <InfoItem
                          label="Father's Occupation"
                          value={application.fatherOccupation}
                        />
                        <InfoItem
                          label="Father's NID"
                          value={application.fatherNationalId}
                        />
                        <InfoItem
                          label="Mother's Name"
                          value={application.motherName}
                        />
                        <InfoItem
                          label="Mother's Occupation"
                          value={application.motherOccupation}
                        />
                        <InfoItem
                          label="Guardian Mobile"
                          value={application.guardianMobile}
                        />
                        <InfoItem
                          label="Yearly Family Income"
                          value={application.yearlyFamilyIncome?.toFixed(2)}
                          icon="৳"
                        />
                      </div>
                    </Section>

                    {/* ADDRESS */}
                    <Section
                      title="Address Information"
                      icon={<MapPin size={18} />}
                    >
                      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        <AddressCard
                          title="Present Address"
                          address={application.presentAddress}
                        />

                        {application.isPermanentAddressSame ? (
                          <div className="rounded-lg bg-muted/40 p-3">
                            <p className="text-sm font-semibold">
                              Permanent Address
                            </p>
                            <p className="mt-2 text-sm text-muted-foreground">
                              Same as present address
                            </p>
                          </div>
                        ) : (
                          <AddressCard
                            title="Permanent Address"
                            address={application.permanentAddress}
                          />
                        )}
                      </div>
                    </Section>

                    {/* PREVIOUS ACADEMIC INFORMATION */}
                    <Section
                      title="Previous Academic Information"
                      icon={<GraduationCap size={18} />}
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <InfoItem
                          label="Previous Institution"
                          value={application.previousInstitution}
                        />
                        <InfoItem
                          label="Previous Class"
                          value={application.previousClass}
                        />
                        <InfoItem
                          label="Previous Roll"
                          value={application.previousRoll}
                        />
                        <InfoItem
                          label="Previous Registration"
                          value={application.previousRegistrationNumber}
                        />
                        <InfoItem
                          label="Previous GPA"
                          value={application.previousGPA}
                        />
                      </div>
                    </Section>

                    {/* DOCUMENTS */}
                    <Section
                      title="Uploaded Documents"
                      icon={<FileText size={18} />}
                    >
                      <div className="space-y-3">
                        {application.photo && (
                          <DocumentRow document={application.photo} />
                        )}

                        {documents.map((document, index) => (
                          <DocumentRow
                            key={`${document.publicId}-${index}`}
                            document={document}
                          />
                        ))}

                        {!application.photo && documents.length === 0 && (
                          <p className="text-sm text-muted-foreground">
                            No documents uploaded.
                          </p>
                        )}
                      </div>
                    </Section>

                    {/* REVIEW INFORMATION */}
                    <Section
                      title="Application Review"
                      icon={<CalendarDays size={18} />}
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <InfoItem
                          label="Current Status"
                          value={application.status.replaceAll("_", " ")}
                        />
                        <InfoItem
                          label="Resubmission Count"
                          value={application.resubmissionCount}
                        />
                        <InfoItem
                          label="Last Resubmitted"
                          value={formatDate(application.lastResubmittedAt)}
                        />
                        <InfoItem
                          label="Last Reviewed"
                          value={formatDate(application.reviewedAt)}
                        />
                        <InfoItem
                          label="Admin Remarks"
                          value={application.adminRemarks}
                        />
                        <InfoItem
                          label="Correction Message"
                          value={application.correctionMessage}
                        />
                      </div>

                      {application.reviewHistory?.length > 0 && (
                        <div className="space-y-3 border-t border-gray-300 border-border pt-4">
                          <h4 className="text-sm font-semibold">
                            Review History
                          </h4>

                          {application.reviewHistory.map((history, index) => (
                            <div
                              key={`${history.reviewedAt}-${index}`}
                              className="rounded-lg border border-gray-300 border-border p-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span
                                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                    statusStyles[history.status] ??
                                    "bg-muted text-muted-foreground"
                                  }`}
                                >
                                  {history.status.replaceAll("_", " ")}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDate(history.reviewedAt)}
                                </span>
                              </div>

                              {history.adminRemarks && (
                                <p className="mt-2 text-sm">
                                  <span className="font-medium">Remarks: </span>
                                  {history.adminRemarks}
                                </p>
                              )}

                              {history.correctionMessage && (
                                <p className="mt-2 text-sm">
                                  <span className="font-medium">
                                    Correction message:{" "}
                                  </span>
                                  {history.correctionMessage}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </Section>
                  </div>

                  {/* FOOTER */}
                  <div className="flex shrink-0 justify-end border-t border-gray-300 border-border bg-muted/30 p-3 sm:p-4">
                    <button
                      type="button"
                      onClick={handleCloseRoleModal}
                      className="rounded-lg border border-gray-300 border-border px-5 py-2 text-sm font-medium hover:bg-muted flex items-center gap-x-2 cursor-pointer"
                    >
                      <LucideIcon.XCircle size={20} className="text-gray-500" />{" "}
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </Modal>

          {/* APPLICATION REVIEW MODAL */}
          <ReviewStudentApplicationModal
            isOpen={isReviewModalOpen}
            application={selectedApplication}
            onClose={() => {
              setIsReviewModalOpen(false);
              setSelectedApplication(null);
            }}
          />
        </div>
      </div>
    </QueryStateHandler>
  );
};

export default StudentApplicationManagementPage;
