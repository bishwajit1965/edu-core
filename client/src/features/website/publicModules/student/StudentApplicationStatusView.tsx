import { useEffect, useState } from "react";
import { getMyStudentApplication } from "../../../publicApiServices/studentApplicationPublicApiService/studentApplicationPublicApiService";
import {
  LucideAlertCircle,
  LucideCheckCircle2,
  LucideEdit,
  LucideFileQuestion,
} from "lucide-react";
import { Link } from "react-router-dom";

interface ReviewHistoryEntry {
  status: string;
  adminRemarks?: string;
  correctionMessage?: string;
  reviewedAt?: string;
}

interface StudentApplication {
  _id: string;
  applicationNumber: string;
  name: string;
  studentEmail: string;
  studentId?: string;
  status: string;
  gender?: string;
  dateOfBirth?: string;
  admissionProgramme?:
    | string
    | {
        name?: string;
        programmeName?: string;
        applicationEndDate?: string;
        academicProgramme?: string | { name?: string };
      };
  createdAt?: string;
  updatedAt?: string;
  isDeleted: boolean;
  applicationEndDate: string;
  adminRemarks?: string;
  correctionMessage?: string;
  reviewHistory?: ReviewHistoryEntry[];
}

const StudentApplicationStatusView = () => {
  const [application, setApplication] = useState<StudentApplication | null>(
    null,
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getMyStudentApplication();

        console.log("MY STUDENT APPLICATION:", result);

        setApplication(result as unknown as StudentApplication | null);
      } catch (error) {
        console.error("APPLICATION FETCH ERROR:", error);

        setError("Unable to load your application details.");
      } finally {
        setLoading(false);
      }
    };

    fetchApplication();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center">Loading application details...</div>
    );
  }

  if (error) {
    return <div className="text-red-600">{error}</div>;
  }

  if (!application) {
    return (
      <div className="rounded-lg border p-6 text-center">
        <h2 className="text-lg font-semibold">No Application Found</h2>
        <p className="mt-2 text-gray-500">
          We could not find an application associated with your student account.
        </p>
      </div>
    );
  }

  const admissionProgramme = application.admissionProgramme;
  const academicProgramme =
    typeof admissionProgramme === "object" && admissionProgramme !== null
      ? admissionProgramme.academicProgramme
      : undefined;
  const programme =
    typeof academicProgramme === "object" && academicProgramme !== null
      ? academicProgramme.name ||
        (typeof admissionProgramme === "object" && admissionProgramme !== null
          ? admissionProgramme.name
          : undefined) ||
        "N/A"
      : typeof admissionProgramme === "object" && admissionProgramme !== null
        ? admissionProgramme.name || "N/A"
        : admissionProgramme || "N/A";

  const applicationEndDate =
    typeof admissionProgramme === "object" && admissionProgramme !== null
      ? (admissionProgramme.applicationEndDate ??
        application.applicationEndDate)
      : application.applicationEndDate;

  const statusStyle =
    application.status === "APPROVED"
      ? "border-green-400 bg-green-50 text-green-800"
      : application.status === "REJECTED"
        ? "border-red-400 bg-red-50 text-red-800"
        : application.status === "CORRECTION_REQUIRED"
          ? "border-amber-400 bg-amber-50 text-amber-800"
          : "border-gray-300 bg-white text-gray-700";

  return (
    <div className="space-y-6">
      {/* ========================================= */}
      {/* APPLICATION INFORMATION */}
      {/* ========================================= */}

      <div className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">My Admission Application</h2>

            <p className="mt-1 text-sm text-gray-500">
              Application Number: {application.applicationNumber}
            </p>
          </div>
          <div>
            {new Date() <=
              new Date(
                typeof application.admissionProgramme === "object" &&
                  application.admissionProgramme !== null
                  ? (application.admissionProgramme.applicationEndDate ??
                      application.applicationEndDate)
                  : application.applicationEndDate,
              ) &&
              !["APPROVED", "REJECTED"].includes(application.status) &&
              !application.isDeleted && (
                <Link
                  to={`/student-application/correction/${application.applicationNumber}`}
                  className="p-0 text-blue-700 flex items-center gap-x-2 border rounded-full px-4 py-1 hover:bg-blue-700 hover:text-white font-semibold"
                >
                  <LucideEdit size={16} />
                  Edit Application
                </Link>
              )}
          </div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            {application.status.replaceAll("_", " ")}
          </span>
        </div>

        <hr className="my-5 text-gray-300" />

        <h3 className="mb-4 font-semibold">Applicant Information</h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Applicant Name</p>
            <p className="font-medium">{application.name}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Email Address</p>
            <p className="font-medium">{application.studentEmail}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Student ID</p>
            <p className="font-medium">
              {application.studentId || "Not assigned"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Gender</p>
            <p className="font-medium">{application.gender || "N/A"}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Date of Birth</p>
            <p className="font-medium">
              {application.dateOfBirth
                ? new Date(application.dateOfBirth).toLocaleDateString()
                : "N/A"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Admission Programme</p>
            <p className="font-medium">{programme}</p>
          </div>
          <div className="text-sm text-gray-600">
            <p className="text-sm text-gray-500">Application Deadline</p>
            <p className="font-medium">
              {applicationEndDate
                ? new Date(applicationEndDate).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })
                : "Not available"}
            </p>{" "}
          </div>
        </div>
      </div>

      {/* ========================================= */}
      {/* CURRENT APPLICATION DECISION */}
      {/* ========================================= */}

      <div className="aura text-emerald-600 bg-green-200 w-full">
        <div className="card bg-base-100 text-base-content">
          <div className="card-body">
            {application.status === "SUBMITTED" ? (
              <div className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm">
                <h3 className="mb-3 text-lg font-semibold">
                  Current Application Status
                </h3>

                <p className="font-semibold text-blue-700">
                  Your application has been submitted successfully.
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  Your application is awaiting administrative review. Please
                  check this section regularly for updates.
                </p>
              </div>
            ) : (
              <div className={`rounded-xl border p-6 shadow-sm ${statusStyle}`}>
                <h3 className="mb-3 text-lg font-semibold">
                  Current Admission Decision
                </h3>

                <p className="text-lg font-bold flex items-center gap-x-2">
                  {application.status === "APPROVED" ? (
                    <LucideCheckCircle2 size={20} />
                  ) : application.status === "REJECTED" ? (
                    <LucideAlertCircle size={20} />
                  ) : (
                    <LucideFileQuestion size={20} />
                  )}{" "}
                  {application.status.replaceAll("_", " ")}
                </p>

                {(application.adminRemarks ||
                  application.correctionMessage) && (
                  <div className="mt-4 rounded-lg border border-current/20 bg-white/60 p-4">
                    <h4 className="mb-2 text-sm font-semibold">
                      Administration Remarks
                    </h4>

                    <p className="text-sm">
                      {application.correctionMessage ||
                        application.adminRemarks}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ========================================= */}
      {/* APPLICATION REVIEW HISTORY */}
      {/* ========================================= */}

      {application.reviewHistory && application.reviewHistory.length > 0 && (
        <div className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-semibold">
            Application Review History
          </h3>

          <div className="space-y-6">
            {application.reviewHistory.map((review, index) => (
              <div
                key={`${review.status}-${review.reviewedAt}-${index}`}
                className="border-l-2 border-gray-300 pl-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-semibold">
                    {review.status.replaceAll("_", " ")}
                  </h4>

                  {review.reviewedAt && (
                    <span className="text-xs text-gray-500">
                      {new Date(review.reviewedAt).toLocaleString()}
                    </span>
                  )}
                </div>

                {review.adminRemarks && (
                  <p className="mt-2 text-sm text-gray-700">
                    {review.adminRemarks}
                  </p>
                )}

                {review.correctionMessage && (
                  <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-800">
                      Correction Required
                    </p>

                    <p className="mt-1 text-sm text-amber-700">
                      {review.correctionMessage}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentApplicationStatusView;
