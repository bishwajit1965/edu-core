import { useMemo, useState } from "react";
import DataTable, {
  type DataTableColumn,
} from "../../../components/ui/DataTable.js";
import Modal from "../../../components/ui/Modal.js";
import QueryStateHandler from "../../../components/ui/QueryStateHandler.js";
import { LucideIcon } from "../../../components/ui/LucideIcons.js";
import type {
  CreateTestimonialPayload,
  ITestimonial,
  TestimonialReasonPayload,
  TestimonialRemarksPayload,
  UpdateTestimonialPayload,
} from "../../../features/testimonialApiService/TestimonialApiService.js";
import {
  approveTestimonial,
  cancelTestimonial,
  createTestimonial,
  getAllTestimonials,
  issueTestimonialPdf,
  publishTestimonial,
  rejectTestimonial,
  returnTestimonial,
  revokeTestimonial,
  softDeleteTestimonial,
  submitTestimonial,
  unpublishTestimonial,
  updateTestimonial,
} from "../../../features/testimonialApiService/TestimonialApiService.js";
import { GLOBAL_API_KEY_CONSTANTS } from "../../../globalApiConstantKeyHub/globalApiKeyConstants.js";
import { useApiQuery } from "../../../hooks/apiQuery/useApiQuery.js";
import Button from "../../../components/ui/Button.js";
import { useApiMutation } from "../../../hooks/apiMutation/useApiMutation.js";
import { useQueryClient } from "@tanstack/react-query";
import PageHeader from "../../../components/ui/PageHeader.js";
import Input from "../../../components/ui/Input.js";
import {
  getAllStudents,
  type Student,
} from "../../../features/students/studentsApi.js";
import Select from "../../../components/ui/Select.js";
import { confirmDelete, showError } from "../../../utils/alert.js";

const statusStyles: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  PENDING_REVIEW: "bg-amber-100 text-amber-800",
  RETURNED_FOR_CORRECTION: "bg-orange-100 text-orange-800",
  APPROVED: "bg-green-100 text-green-800",
  ISSUED: "bg-blue-100 text-blue-800",
  REJECTED: "bg-red-100 text-red-800",
  CANCELLED: "bg-gray-200 text-gray-700",
  REVOKED: "bg-red-100 text-red-800",
};

const formatStatus = (status: string) =>
  status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (date?: string | null) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date?: string | null) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const DetailItem = ({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) => (
  <div className="min-w-0">
    <p className="text-xs text-base-content/50 mb-1">{label}</p>
    <p className="text-sm font-medium wrap-break-words">{value || "—"}</p>
  </div>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-base font-bold border-b border-base-content/10 pb-2 mb-3">
    {children}
  </h3>
);

const TestimonialManagementPage = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [isOpenFormModal, setIsOpenFormModal] = useState(false);
  const [selectedTestimonial, setSelectedTestimonial] =
    useState<ITestimonial | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [id, setId] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const [isDeleting, setIsDeleting] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [printingTestimonialId, setPrintingTestimonialId] = useState<
    string | null
  >(null);
  const isEditing = Boolean(selectedTestimonial);

  // MESSAGE SENDING RELATED STATE ANS ACTION CONFIGURATIONS FOLLOW
  type TestimonialAction = "RETURN" | "REJECT" | "CANCEL" | "REVOKE";

  const [actionModal, setActionModal] = useState<{
    isOpen: boolean;
    action: TestimonialAction | null;
    testimonialId: string;
  }>({
    isOpen: false,
    action: null,
    testimonialId: "",
  });

  const closeActionModal = () => {
    setActionModal({ isOpen: false, action: null, testimonialId: "" });
    setRemarks("");
  };

  const handleTestimonialAction = async () => {
    if (!actionModal.action || !actionModal.testimonialId || !remarks.trim()) {
      return;
    }
    const { action, testimonialId } = actionModal;
    try {
      setIsSubmitting(true);
      if (action === "RETURN") {
        await returnTestimonialByPrincipalForCorrectionMutation.mutateAsync({
          id: testimonialId,
          payload: { remarks: remarks.trim() },
        });
      } else if (action === "REJECT") {
        await rejectTestimonialMutation.mutateAsync({
          id: testimonialId,
          payload: { remarks: remarks.trim() },
        });
      } else if (action === "CANCEL") {
        await cancelTestimonialMutation.mutateAsync({
          id: testimonialId,
          payload: { reason: remarks.trim() },
        });
      } else {
        await revokeTestimonialMutation.mutateAsync({
          id: testimonialId,
          payload: { reason: remarks.trim() },
        });
      }
      await handleRefetch();
      closeActionModal();
    } catch (error) {
      console.error(`Unable to ${action.toLowerCase()} testimonial`, error);
      showError(`Unable to ${action.toLowerCase()} testimonial.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getActionConfig = (action: TestimonialAction) => {
    switch (action) {
      case "RETURN":
        return {
          title: "Return for correction",
          description: "Provide correction description",
          placeholder: "Enter correction remarks...",
          submitText: "Return",
        };

      case "REJECT":
        return {
          title: "Reject Testimonial",
          description: "Provide the reason for rejection.",
          placeholder: "Enter rejection reason...",
          submitText: "Reject",
        };

      case "CANCEL":
        return {
          title: "Cancel Testimonial",
          description: "Provide the reason for cancellation.",
          placeholder: "Enter cancellation reason...",
          submitText: "Cancel Testimonial",
        };

      case "REVOKE":
        return {
          title: "Revoke Testimonial",
          description: "Provide the reason for revocation.",
          placeholder: "Enter revocation reason...",
          submitText: "Revoke",
        };
    }
  };

  const openActionModal = (
    action: TestimonialAction,
    testimonialId: string,
  ) => {
    setRemarks("");
    setActionModal({
      isOpen: true,
      action,
      testimonialId,
    });
  };

  const [formData, setFormData] = useState<{
    studentId?: string;
    academicSession?: string;
    examination?: string;
    result?: string;
    leavingDate?: string;
    purpose: string;
    testimonialContent: string;
    educationBoard: string;
    presentAddress: string;
    permanentAddress: string;
  }>({
    purpose: "",
    testimonialContent: "",
    educationBoard: "",
    presentAddress: "",
    permanentAddress: "",
  });

  //** -----------------------------------------------
  //** API QUERIES & MUTATIONS FOLLOW
  //** -----------------------------------------------

  // Fetch testimonials data using the useApiQuery hook
  const { data, isLoading, isPending, isError, error } = useApiQuery({
    key: [...GLOBAL_API_KEY_CONSTANTS.TESTIMONIAL],
    queryFn: () => getAllTestimonials(),
  });

  // FETCH STUDENTS
  const { data: students } = useApiQuery({
    key: [...GLOBAL_API_KEY_CONSTANTS.STUDENT],
    queryFn: getAllStudents,
  });

  // Create / Update testimonial mutation
  const testimonialMutation = useApiMutation({
    method: isEditing && selectedTestimonial ? "update" : "create",
    key: [...GLOBAL_API_KEY_CONSTANTS.TESTIMONIAL],
    mutationFn:
      isEditing && selectedTestimonial
        ? ({ testimonialId, payload }) =>
            updateTestimonial(
              testimonialId as string,
              payload as UpdateTestimonialPayload,
            )
        : ({ payload }) =>
            createTestimonial(payload as CreateTestimonialPayload),
  });

  // Submit testimonial for Principal's review
  const testimonialApproveMutation = useApiMutation({
    method: "update",
    mutationFn: ({ id }) => submitTestimonial(String(id)),
  });

  // Sent testimonial after Principal's approval
  const approveTestimonialByPrincipalMutation = useApiMutation({
    method: "update",
    mutationFn: ({ id, payload }) =>
      approveTestimonial(String(id), payload as TestimonialRemarksPayload),
  });

  // 7. 📌 Return testimonial for correction G_MET-
  const returnTestimonialByPrincipalForCorrectionMutation = useApiMutation({
    method: "update",
    mutationFn: ({ id, payload }) =>
      returnTestimonial(String(id), payload as TestimonialRemarksPayload),
  });

  // 8. 🔀 Reject testimonial GM-514
  const rejectTestimonialMutation = useApiMutation({
    method: "update",
    mutationFn: ({ id, payload }) =>
      rejectTestimonial(String(id), payload as TestimonialRemarksPayload),
  });

  //  9. ✅ Publish testimonial after approval 🔀495
  const publishTestimonialMutation = useApiMutation({
    method: "update",
    mutationFn: ({ id }) => publishTestimonial(String(id)),
  });

  // 10 🚀 Unpublish testimonial if needed GM-514
  const unpublishTestimonialMutation = useApiMutation({
    method: "update",
    mutationFn: ({ id }) => unpublishTestimonial(String(id)),
  });

  // 11. ⭐ Cancel testimonial G_MET-
  const cancelTestimonialMutation = useApiMutation({
    method: "update",
    mutationFn: ({ id, payload }) =>
      cancelTestimonial(String(id), payload as TestimonialReasonPayload),
  });

  // 12. 👉 Revoke Testimonial G_MET-
  const revokeTestimonialMutation = useApiMutation({
    method: "update",
    mutationFn: ({ id, payload }) =>
      revokeTestimonial(String(id), payload as TestimonialReasonPayload),
  });

  // 13. 🔴 Testimonial soft delete mutation
  const testimonialSoftDeleteMutation = useApiMutation({
    method: "delete",
    mutationFn: ({ id }) => softDeleteTestimonial(String(id)),
  });

  // Fetch testimonials data using the useApiQuery hook
  const testimonials = useMemo(
    () => data?.testimonials ?? [],
    [data?.testimonials],
  );

  const filteredTestimonials = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    if (!searchTerm) return testimonials;

    return testimonials.filter((testimonial) => {
      const student = testimonial.studentSnapshot;

      return [
        student.name,
        student.studentId,
        student.roll,
        student.registrationNumber,
        student.className,
        student.group,
        student.academicSession,
        testimonial.purpose,
        testimonial.serialNumber,
        testimonial.status,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(searchTerm),
      );
    });
  }, [testimonials, search]);

  /**============================================
   *  TESTIMONIAL MANAGEMENT HANDLERS FOLLOW
   * ============================================*/

  const handleSelectStudent = (id: string) => {
    const student = students?.find(
      (student) => student.studentId === id.toString(),
    );
    setSelectedStudent(student ?? null);
    setFormData((prev) => ({
      ...prev,
      studentId: student?.studentId.toString() ?? "",
      academicSession: student?.academicSession ?? "",
      educationBoard: student?.educationBoard ?? "",
      presentAddress: student?.presentAddress ?? "",
      permanentAddress: student?.permanentAddress ?? "",
    }));
    setId(student?.studentId ?? "");
    setValidationErrors((prev) => ({
      ...prev,
      studentId: "",
    }));
  };

  const handleResetSelectedStudent = () => {
    setId("");
    setSelectedStudent(null);
    setFormData({
      studentId: "",
      academicSession: "",
      examination: "",
      result: "",
      leavingDate: "",
      purpose: "",
      testimonialContent: "",
      educationBoard: "",
      presentAddress: "",
      permanentAddress: "",
    });

    setValidationErrors((prev) => ({
      ...prev,
      studentId: "",
    }));
  };

  const handleViewTestimonial = (testimonial: ITestimonial) => {
    setSelectedTestimonial(testimonial);
    setIsOpenModal(true);
  };

  const handleCloseTestimonialModal = () => {
    setIsOpenModal(false);
    setSelectedTestimonial(null);
    setIsOpenFormModal(false);
    setFormData({
      studentId: "",
      academicSession: "",
      examination: "",
      result: "",
      leavingDate: "",
      purpose: "",
      testimonialContent: "",
      educationBoard: "",
      presentAddress: "",
      permanentAddress: "",
    });
  };

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      | React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateTestimonial = () => {
    setSelectedTestimonial(null);
    setFormData({
      studentId: selectedStudent?.studentId ?? "",
      academicSession: selectedStudent?.academicSession ?? "",
      examination: "",
      result: "",
      leavingDate: "",
      purpose: "",
      testimonialContent: "",
      educationBoard: selectedStudent?.educationBoard ?? "",
      presentAddress: selectedStudent?.presentAddress ?? "",
      permanentAddress: selectedStudent?.permanentAddress ?? "",
    });
    setValidationErrors({});
    setIsOpenFormModal(true);
    setSelectedTestimonial(null);
  };

  const handleUpdateTestimonial = (testimonial: ITestimonial) => {
    setSelectedTestimonial(testimonial);
    const student = students?.find(
      (item) => item.studentId === testimonial.studentSnapshot.studentId,
    );
    setSelectedStudent(student ?? null);
    setId(student?.studentId ?? "");
    setFormData({
      purpose: testimonial.purpose ?? "",
      testimonialContent: testimonial.testimonialContent ?? "",
      educationBoard: testimonial.studentSnapshot.educationBoard ?? "",
      presentAddress: testimonial.studentSnapshot.presentAddress ?? "",
      permanentAddress: testimonial.studentSnapshot.permanentAddress ?? "",
    });
    setIsOpenModal(false);
    setIsOpenFormModal(true);
  };

  const handleRefetch = async () => {
    await queryClient.invalidateQueries({
      queryKey: [...GLOBAL_API_KEY_CONSTANTS.TESTIMONIAL],
    });
  };

  const onSubmit = async (
    payload: CreateTestimonialPayload | UpdateTestimonialPayload,
    testimonialId?: string,
  ): Promise<void> => {
    if (testimonialId) {
      await testimonialMutation.mutateAsync({ testimonialId, payload });
    } else {
      await testimonialMutation.mutateAsync({ payload });
    }

    handleRefetch();
    handleCloseTestimonialModal();
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!isEditing && !selectedStudent) {
      errors.studentId = "Please select a student.";
    }

    if (!formData.purpose?.trim()) {
      errors.purpose = "Purpose is required.";
    }

    if (!formData.testimonialContent?.trim()) {
      errors.testimonialContent = "Testimonial content is required.";
    }

    setValidationErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      if (isEditing && selectedTestimonial) {
        const payload: UpdateTestimonialPayload = {
          purpose: (formData.purpose ?? "").trim(),
          testimonialContent: (formData.testimonialContent ?? "").trim(),
        };

        await onSubmit(payload, selectedTestimonial._id);
      } else if (selectedStudent) {
        const payload: CreateTestimonialPayload = {
          studentId: (formData.studentId || selectedStudent.studentId).trim(),
          academicSession: (
            formData.academicSession ||
            selectedStudent.academicSession ||
            ""
          ).trim(),
          examination: (formData.examination ?? "").trim(),
          result: (formData.result ?? "").trim(),
          leavingDate: formData.leavingDate
            ? new Date(formData.leavingDate).toISOString()
            : undefined,
          purpose: (formData.purpose ?? "").trim(),
          testimonialContent: (formData.testimonialContent ?? "").trim(),
        };

        await onSubmit(payload);
      }
    } catch (error) {
      console.error("Error submitting testimonial:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // After Principal's review
  const handleSubmitTestimonialAfterPrincipalReview = async (
    id: string,
    payload: TestimonialRemarksPayload,
  ) => {
    try {
      setIsDeleting(true);
      const confirmed = await confirmDelete();
      if (!confirmed.isConfirmed) return;
      await approveTestimonialByPrincipalMutation.mutateAsync({ id, payload });
      await handleRefetch();
    } catch (error) {
      console.error(
        "Error in submitting testimonial for principal's review!",
        error,
      );
      showError("Encountered in submitting testimonial for review!");
    } finally {
      setIsDeleting(false);
    }
  };

  // Submit for Principal's review
  const handleSubmitTestimonialForPrincipalReview = async (id: string) => {
    try {
      setIsDeleting(true);
      const confirmed = await confirmDelete();
      if (!confirmed.isConfirmed) return;
      await testimonialApproveMutation.mutateAsync({ id });
      await handleRefetch();
    } catch (error) {
      console.error(
        "Error in submitting testimonial for principal's review!",
        error,
      );
      showError("Encountered in submitting testimonial for review!");
    } finally {
      setIsDeleting(false);
    }
  };

  // 8. 🔀 Reject testimonial G_MUT-196 G_BTN-844

  // 9. ✅ Publish testimonial G_MUT-196 G_BTN-829
  const publishApprovedTestimonial = async (id: string) => {
    try {
      await publishTestimonialMutation.mutateAsync({
        id,
      });
      await handleRefetch();
    } catch (error) {
      console.error("Error in publishing testimonial!", error);
      showError("Encountered error in publishing testimonial!");
    }
  };

  // 10. 🚀 Unpublish testimonial GM-203 G_BTN-841
  const unpublishPublishedTestimonial = async (id: string) => {
    try {
      await unpublishTestimonialMutation.mutateAsync({
        id,
      });
      await handleRefetch();
    } catch (error) {
      console.error("Error in unpublishing testimonial!", error);
      showError("Encountered error in unpublishing testimonial!");
    }
  };

  // 13. Soft delete testimonial
  const handleSoftDeleteTestimonial = async (id: string) => {
    try {
      setIsDeleting(true);
      const confirmed = await confirmDelete();
      if (!confirmed.isConfirmed) return;
      await testimonialSoftDeleteMutation.mutateAsync({ id });
      await handleRefetch();
    } catch (error) {
      console.error("Error in deleting testimonial!", error);
      showError("Encountered in deleting testimonial!");
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle Print Testimonial
  const handlePrintTestimonial = async (testimonialId: string) => {
    // Open the tab immediately to avoid browser popup blocking after the API call.
    const printWindow = window.open("about:blank", "_blank");

    if (!printWindow) {
      showError("Please allow pop-ups to open the testimonial PDF.");
      return;
    }

    try {
      setPrintingTestimonialId(testimonialId);

      const document = await issueTestimonialPdf(testimonialId);

      if (!document?.url) {
        throw new Error("The PDF URL was not returned by the server.");
      }

      printWindow.location.href = document.url;

      // Refresh the list so the issued-document details are up to date.
      await handleRefetch();
    } catch (error) {
      printWindow.close();
      console.error("Unable to issue testimonial PDF:", error);
      showError("Unable to generate or open the testimonial PDF.");
    } finally {
      setPrintingTestimonialId(null);
    }
  };

  const columns: DataTableColumn<ITestimonial>[] = [
    {
      header: "Student",
      className: "min-w-52",
      cell: (row) => (
        <div className="flex items-center gap-3">
          {row.studentSnapshot.photo?.url ? (
            <img
              src={row.studentSnapshot.photo.url}
              alt={row.studentSnapshot.name}
              className="w-10 h-10 rounded-full object-cover border border-base-300"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-base-200 flex items-center justify-center text-base-content/50">
              <LucideIcon.User size={18} />
            </div>
          )}

          <div>
            <p className="font-semibold">{row.studentSnapshot.name}</p>
            <p className="text-xs text-base-content/60">
              {row.studentSnapshot.studentId}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Academic Details",
      className: "min-w-44",
      cell: (row) => (
        <div>
          <p className="font-medium">{row.studentSnapshot.className}</p>
          <p className="text-xs text-base-content/60">
            {row.studentSnapshot.group || row.studentSnapshot.department || "—"}
            {" · "}
            {row.studentSnapshot.academicSession}
          </p>
        </div>
      ),
    },
    {
      header: "Purpose",
      accessorKey: "purpose",
      className: "min-w-44",
    },
    {
      header: "Status",
      accessorKey: "status",
      className: "min-w-48",
      cell: (row) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
            statusStyles[row.status] ?? "bg-gray-100 text-gray-700"
          }`}
        >
          {formatStatus(row.status)}
        </span>
      ),
    },
    {
      header: "Publication",
      accessorKey: "isPublished",
      className: "min-w-32",
      cell: (row) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            row.isPublished
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          {row.isPublished ? "Published" : "Unpublished"}
        </span>
      ),
    },
    {
      header: "Created",
      accessorKey: "createdAt",
      className: "min-w-28",
      cell: (row) => formatDate(row.createdAt),
    },
  ];

  const testimonialContent =
    selectedTestimonial && selectedTestimonial.testimonialContent;
  const formStudentSnapshot = selectedTestimonial?.studentSnapshot;
  const selectedAcademicRecord = selectedStudent?.academicHistory?.find(
    (record) => record.academicSession === selectedStudent.academicSession,
  );

  return (
    <>
      <QueryStateHandler
        isLoading={isLoading}
        isPending={isPending}
        isError={isError}
        error={error}
        loadingMessage="Loading testimonials..."
      >
        <div className="space-y-5">
          <PageHeader
            subject="Total Testimonials"
            dataLength={testimonials?.length ?? 0}
            description="Create and manage student testimonials and their approval workflow."
            actions={
              <div className="">
                {/* 3. Create Testimonial G_METHOD-  G_MUT-  */}
                <Button
                  onClick={
                    isOpenModal
                      ? handleCloseTestimonialModal
                      : handleCreateTestimonial
                  }
                  icon={isOpenModal ? LucideIcon.Eye : LucideIcon.FilePlus2}
                  size="xs"
                  variant="primary"
                  disabled={!isOpenModal && !selectedStudent}
                >
                  {isOpenModal ? "Back to Testimonial" : "Create Testimonial"}
                </Button>
              </div>
            }
          />

          <div className="space-y-2">
            {selectedStudent && (
              <div className="flex items-center gap-x-4">
                <img
                  src={selectedStudent?.photo?.url}
                  alt={selectedStudent?.rollNumber ?? ""}
                  className="w-20 h-20 rounded-full border border-gray-300 shadow"
                />
                <div className="font-bold">
                  <p className="text-lg">{selectedStudent?.name}</p>
                  <p className="uppercase text-xs">
                    {selectedStudent
                      ? `Student Id • ${id}`
                      : "Student not found"}
                  </p>
                  <p className="uppercase text-xs">{`Roll No • ${selectedStudent?.rollNumber}`}</p>
                </div>
              </div>
            )}
            {id && (
              <p className="text-green-500 font-bold uppercase">
                Selected student: {id}
              </p>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSelectStudent(id);
              }}
              className="space-y-4"
            >
              <Select
                label="Select Student"
                name="studentId"
                placeholder="Choose a student"
                value={id}
                onChange={(e) => setId(e.target.value)}
                options={
                  students?.map((student) => ({
                    label: `${student.name} — ${student.studentId} — Roll: ${student.rollNumber}`,
                    value: student?.studentId,
                  })) ?? []
                }
              />

              <div className="flex items-center gap-4">
                <Button
                  type="submit"
                  size="md"
                  variant="primary"
                  disabled={!id}
                >
                  <LucideIcon.Search size={20} /> Search Student
                </Button>
                <Button
                  type="button"
                  onClick={handleResetSelectedStudent}
                  size="md"
                  variant="warning"
                  className={`${!selectedStudent ? "invisible" : "visible"}`}
                >
                  <LucideIcon.RefreshCcw size={20} /> Reset
                </Button>
              </div>
            </form>

            {validationErrors.studentId && (
              <p className="text-sm text-error mt-1">
                {validationErrors.studentId}
              </p>
            )}
          </div>

          {/* TESTIMONIAL WORKFLOW INSTRUCTION BAR */}
          <div className="mb-5 rounded-xl border border-info/30 bg-info/5 p-4">
            <div className="flex items-center gap-2 mb-3">
              <LucideIcon.Info className="text-info" size={20} />
              <h3 className="font-semibold text-base-content">
                Office Staff – Testimonial Processing Guide
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="flex gap-2">
                <LucideIcon.FilePlus2
                  className="text-primary shrink-0 mt-0.5"
                  size={18}
                />
                <div>
                  <p className="font-medium text-sm">1. Prepare</p>
                  <p className="text-xs text-base-content/70">
                    Create a testimonial using the student's verified
                    information.
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <LucideIcon.Send
                  className="text-primary shrink-0 mt-0.5"
                  size={18}
                />
                <div>
                  <p className="font-medium text-sm">2. Submit</p>
                  <p className="text-xs text-base-content/70">
                    Submit the completed draft to the Principal for review.
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <LucideIcon.RefreshCcw
                  className="text-warning shrink-0 mt-0.5"
                  size={18}
                />
                <div>
                  <p className="font-medium text-sm">3. Review Decision</p>
                  <p className="text-xs text-base-content/70">
                    If returned, correct the document and submit it again.
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <LucideIcon.CheckCircle
                  className="text-success shrink-0 mt-0.5"
                  size={18}
                />
                <div>
                  <p className="font-medium text-sm">4. Complete</p>
                  <p className="text-xs text-base-content/70">
                    After approval, publish or issue the testimonial as
                    required.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-base-content/10 flex items-start gap-2">
              <LucideIcon.Lightbulb
                className="text-warning shrink-0 mt-0.5"
                size={16}
              />
              <p className="text-xs text-base-content/70">
                <strong>Remember:</strong> Available actions depend on the
                current testimonial status. Hover over action icons to
                understand their purpose. Always check the Principal's remarks
                before making corrections.
              </p>
            </div>
          </div>

          {/* DATA TABLE */}
          <DataTable
            data={filteredTestimonials}
            columns={columns}
            getRowId={(row) => row._id}
            labelText="All Testimonials"
            dataLength={data?.pagination.total ?? testimonials.length}
            searchValue={search}
            onSearchChange={setSearch}
            onSearchClear={setSearch}
            searchPlaceholder="Search student, ID, session, purpose..."
            emptyMessage="No testimonials found."
            actions={(row) => (
              <div className="space-y-2 lg:flex-col flex-row">
                {/* 2. View testimonial G_METHOD-  G_MUT- */}
                <Button
                  type="button"
                  title="View testimonial"
                  onClick={() => handleViewTestimonial(row)}
                  variant="outline"
                  size="xs"
                >
                  <LucideIcon.Eye size={16} />
                </Button>

                {/* 3. Approved testimonial G_METHOD-  G_MUT- */}

                <Button
                  type="button"
                  title="Approves after principal's review."
                  onClick={() =>
                    handleSubmitTestimonialAfterPrincipalReview(row?._id, {
                      remarks: row.approval?.remarks ?? "",
                    })
                  }
                  variant="outline"
                  disabled={isSubmitting}
                  size="xs"
                >
                  {isDeleting ? (
                    <LucideIcon.Loader size={16} />
                  ) : (
                    <LucideIcon.ClipboardCheckIcon size={16} />
                  )}
                </Button>

                {/* 4. UPDATE — DRAFT OR RETURNED G_METHOD-  G_MUT- */}

                {["DRAFT", "RETURNED_FOR_CORRECTION"].includes(row.status) && (
                  <Button
                    type="button"
                    title="Update testimonial"
                    onClick={() => handleUpdateTestimonial(row)}
                    variant="outline"
                    size="xs"
                  >
                    <LucideIcon.Edit size={16} />
                  </Button>
                )}

                {/* 5. SUBMIT — draft or returned for principal's review G_METHOD-  G_MUT- */}

                {["DRAFT", "RETURNED_FOR_CORRECTION"].includes(row.status) && (
                  <Button
                    type="button"
                    title="Submit testimonial for review"
                    onClick={() =>
                      handleSubmitTestimonialForPrincipalReview(row?._id)
                    }
                    variant="outline"
                    disabled={isSubmitting}
                    size="xs"
                  >
                    {isDeleting ? (
                      <LucideIcon.Loader size={16} />
                    ) : (
                      <LucideIcon.SendIcon size={16} />
                    )}
                  </Button>
                )}

                {/* PUBLISH / UNPUBLISH / REVOKE — approved only */}

                {row.status === "APPROVED" && (
                  <>
                    {/* 9. 🔀 Publish testimonial G_METHOD-501 */}
                    {!row.isPublished ? (
                      <Button
                        type="button"
                        title="Publish testimonial."
                        onClick={() => {
                          publishApprovedTestimonial(row._id);
                        }}
                        variant="outline"
                        disabled={isSubmitting}
                        size="xs"
                      >
                        {isSubmitting ? (
                          <LucideIcon.Loader size={16} />
                        ) : (
                          <LucideIcon.CheckCheckIcon size={16} />
                        )}
                      </Button>
                    ) : (
                      <>
                        {/* 10. 📘 Unpublish testimonial G_METHOD- */}
                        <Button
                          type="button"
                          title="Unpublish testimonial."
                          onClick={() => {
                            unpublishPublishedTestimonial(row._id);
                          }}
                          variant="outline"
                          disabled={isSubmitting}
                          size="xs"
                        >
                          {isSubmitting ? (
                            <LucideIcon.Loader size={16} />
                          ) : (
                            <LucideIcon.EyeClosedIcon size={16} />
                          )}
                        </Button>
                      </>
                    )}
                  </>
                )}

                {/* 7. 📌 RETURN — pending review only by principal for correction */}

                {row.status === "PENDING_REVIEW" && (
                  <Button
                    type="button"
                    title="Submit to return for correction."
                    onClick={() => openActionModal("RETURN", row._id)}
                    variant="outline"
                    disabled={isSubmitting}
                    size="xs"
                  >
                    {isSubmitting ? (
                      <LucideIcon.Loader size={16} />
                    ) : (
                      <LucideIcon.RefreshCcw size={16} />
                    )}
                  </Button>
                )}

                {/* 8. REJECT — pending review only */}

                {row.status === "PENDING_REVIEW" && (
                  <Button
                    type="button"
                    title="Reject testimonial"
                    onClick={() => openActionModal("REJECT", row._id)}
                    variant="outline"
                    disabled={isSubmitting}
                    size="xs"
                  >
                    <LucideIcon.XCircle size={16} />
                  </Button>
                )}

                {/* 11.  Cancel testimonial G_METHOD-  G_MUT- */}

                <Button
                  type="button"
                  onClick={() => openActionModal("CANCEL", row._id)}
                  title="Cancel testimonial."
                  variant="outline"
                  disabled={isSubmitting}
                  size="xs"
                >
                  <LucideIcon.XCircle size={16} />
                </Button>

                {/* 12. 🔀 Revoke testimonial G_METHOD-  G_MUT- */}

                {row.status === "APPROVED" && (
                  <Button
                    type="button"
                    title="Revoke testimonial"
                    onClick={() => openActionModal("REVOKE", row._id)}
                    variant="outline"
                    disabled={isSubmitting}
                    size="xs"
                  >
                    <LucideIcon.ShieldAlert size={16} />
                  </Button>
                )}

                {/* 13. 🔴 SOFT DELETE — draft only G_METHOD-  */}

                {row.status === "DRAFT" && (
                  <Button
                    type="button"
                    title="Soft delete testimonial"
                    onClick={() => handleSoftDeleteTestimonial(row?._id)}
                    variant="outline"
                    disabled={isDeleting}
                    size="xs"
                  >
                    {isDeleting ? (
                      <LucideIcon.Loader size={16} />
                    ) : (
                      <LucideIcon.Trash2 size={16} />
                    )}
                  </Button>
                )}

                {/* 14. OFFICIAL TESTIMONIAL PDF — APPROVED AND PUBLISHED ONLY */}

                {row.status === "APPROVED" && row.isPublished && (
                  <Button
                    type="button"
                    title={
                      row.issuedDocument?.url
                        ? "Open issued testimonial PDF"
                        : "Generate and open official testimonial PDF"
                    }
                    onClick={() => void handlePrintTestimonial(row._id)}
                    variant="outline"
                    size="xs"
                    disabled={printingTestimonialId === row._id}
                  >
                    {printingTestimonialId === row._id ? (
                      <LucideIcon.Loader size={16} className="animate-spin" />
                    ) : (
                      <LucideIcon.Printer size={16} />
                    )}
                  </Button>
                )}
              </div>
            )}
          />
        </div>

        {/* HANDLE TESTIMONIAL MODAL */}
        <Modal
          isOpen={isOpenModal}
          onClose={() => {
            setIsOpenModal(false);
            setSelectedTestimonial(null);
          }}
          title="Testimonial Details"
          className="max-w-4xl"
        >
          {selectedTestimonial && (
            <div className="space-y-6 p-1">
              {/* Student Profile */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 bg-base-200/50 rounded-xl p-4">
                {selectedTestimonial.studentSnapshot.photo?.url ? (
                  <img
                    src={selectedTestimonial.studentSnapshot.photo.url}
                    alt={selectedTestimonial.studentSnapshot.name}
                    className="w-24 h-24 rounded-xl object-cover border border-base-content/10"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-xl bg-base-300 flex items-center justify-center">
                    <LucideIcon.User size={36} />
                  </div>
                )}

                <div className="flex-1 text-center sm:text-left space-y-1">
                  <h3 className="text-xl font-bold">
                    {selectedTestimonial.studentSnapshot.name}
                  </h3>
                  <p className="text-sm text-base-content/60">
                    Student ID: {selectedTestimonial.studentSnapshot.studentId}
                  </p>
                  <p className="text-sm text-base-content/60">
                    {selectedTestimonial.studentSnapshot.className}
                    {" · "}
                    {selectedTestimonial.studentSnapshot.group ||
                      selectedTestimonial.studentSnapshot.department ||
                      "—"}
                    {" · "}
                    {selectedTestimonial.studentSnapshot.academicSession}
                  </p>

                  <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[selectedTestimonial.status] ??
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {formatStatus(selectedTestimonial.status)}
                    </span>

                    <span className="rounded-full px-3 py-1 text-xs font-semibold bg-base-300 text-base-content">
                      {selectedTestimonial.isPublished
                        ? "Published"
                        : "Unpublished"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Personal Information */}
              <section>
                <SectionTitle>Personal Information</SectionTitle>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <DetailItem
                    label="Father's Name"
                    value={selectedTestimonial.studentSnapshot.fatherName}
                  />
                  <DetailItem
                    label="Mother's Name"
                    value={selectedTestimonial.studentSnapshot.motherName}
                  />
                  <DetailItem
                    label="Father's Occupation"
                    value={selectedTestimonial.studentSnapshot.fatherOccupation}
                  />
                  <DetailItem
                    label="Mother's Occupation"
                    value={selectedTestimonial.studentSnapshot.motherOccupation}
                  />
                  <DetailItem
                    label="Date of Birth"
                    value={formatDate(
                      selectedTestimonial.studentSnapshot.dateOfBirth,
                    )}
                  />
                  <DetailItem
                    label="Gender"
                    value={selectedTestimonial.studentSnapshot.gender}
                  />
                  <DetailItem
                    label="Student Email"
                    value={selectedTestimonial.studentSnapshot.studentEmail}
                  />
                  <DetailItem
                    label="Birth Registration Number"
                    value={
                      selectedTestimonial.studentSnapshot
                        .birthRegistrationNumber
                    }
                  />
                  <DetailItem
                    label="Student ID"
                    value={selectedTestimonial.studentSnapshot.studentId}
                  />
                  <DetailItem
                    label="Roll Number"
                    value={selectedTestimonial.studentSnapshot.roll}
                  />
                  <DetailItem
                    label="Registration Number"
                    value={
                      selectedTestimonial.studentSnapshot.registrationNumber
                    }
                  />
                  <DetailItem
                    label="Education Board"
                    value={selectedTestimonial.studentSnapshot.educationBoard}
                  />
                  <DetailItem
                    label="Present Address"
                    value={selectedTestimonial.studentSnapshot.presentAddress}
                  />
                  <DetailItem
                    label="Permanent Address"
                    value={selectedTestimonial.studentSnapshot.permanentAddress}
                  />
                  <DetailItem
                    label="Admission Date"
                    value={formatDate(
                      selectedTestimonial.studentSnapshot.admissionDate,
                    )}
                  />
                  <DetailItem
                    label="Leaving Date"
                    value={formatDate(
                      selectedTestimonial.studentSnapshot.leavingDate,
                    )}
                  />
                </div>
              </section>

              {/* Academic Information */}
              <section>
                <SectionTitle>Academic & Examination Information</SectionTitle>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <DetailItem
                    label="Class"
                    value={selectedTestimonial.studentSnapshot.className}
                  />
                  <DetailItem
                    label="Group"
                    value={selectedTestimonial.studentSnapshot.group}
                  />
                  <DetailItem
                    label="Section"
                    value={selectedTestimonial.studentSnapshot.section}
                  />
                  <DetailItem
                    label="Academic Session"
                    value={selectedTestimonial.studentSnapshot.academicSession}
                  />
                  <DetailItem
                    label="Examination"
                    value={selectedTestimonial.studentSnapshot.examination}
                  />
                  <DetailItem
                    label="Result"
                    value={selectedTestimonial.studentSnapshot.result}
                  />
                  <DetailItem
                    label="Board Roll Number"
                    value={selectedTestimonial.studentSnapshot.boardRollNumber}
                  />
                  <DetailItem
                    label="Registration Year"
                    value={selectedTestimonial.studentSnapshot.registrationYear?.toString()}
                  />
                  <DetailItem
                    label="Purpose"
                    value={selectedTestimonial.purpose}
                  />
                </div>
              </section>

              {/* Subjects */}
              <section>
                <SectionTitle>Subjects Studied</SectionTitle>

                <div className="overflow-x-auto rounded-lg border border-base-content/10">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-base-200">
                      <tr>
                        <th className="px-4 py-3">#</th>
                        <th className="px-4 py-3">Subject Code</th>
                        <th className="px-4 py-3">Subject Name</th>
                        <th className="px-4 py-3">Subject Type</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-base-content/10">
                      {selectedTestimonial.subjects?.length ? (
                        selectedTestimonial.subjects.map((subject, index) => (
                          <tr key={`${subject.subjectCode}-${index}`}>
                            <td className="px-4 py-3">{index + 1}</td>
                            <td className="px-4 py-3 font-medium">
                              {subject.subjectCode}
                            </td>
                            <td className="px-4 py-3">{subject.subjectName}</td>
                            <td className="px-4 py-3">
                              {formatStatus(
                                subject.subjectType === "OPTIONAL"
                                  ? "FOURTH"
                                  : subject.subjectType,
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-4 py-6 text-center text-base-content/50"
                          >
                            No subjects found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Testimonial Content */}
              <section>
                <SectionTitle>Testimonial Content</SectionTitle>

                <div className="rounded-lg border border-base-content/10 bg-base-200/30 p-4">
                  <p className="text-sm leading-7 whitespace-pre-wrap">
                    {testimonialContent || "No testimonial content available."}
                  </p>
                </div>
              </section>

              {/* Approval Information */}
              <section>
                <SectionTitle>Approval Information</SectionTitle>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <DetailItem
                    label="Reviewed By"
                    value={selectedTestimonial.approval?.reviewedBy}
                  />
                  <DetailItem
                    label="Reviewed At"
                    value={formatDateTime(
                      selectedTestimonial.approval?.reviewedAt,
                    )}
                  />
                  <div className="sm:col-span-2">
                    <DetailItem
                      label="Approval Remarks"
                      value={selectedTestimonial.approval?.remarks}
                    />
                  </div>
                </div>
              </section>

              {/* Review History */}
              <section>
                <SectionTitle>Review History</SectionTitle>

                {selectedTestimonial.reviewHistory?.length ? (
                  <div className="space-y-3">
                    {selectedTestimonial.reviewHistory.map((history, index) => (
                      <div
                        key={`${history.action}-${index}`}
                        className="flex gap-3 border-l-2 border-base-300 pl-4 py-1"
                      >
                        <div className="flex-1 space-y-1">
                          <p className="font-semibold text-sm">
                            {formatStatus(history.action)}
                          </p>
                          <p className="text-xs text-base-content/60">
                            {formatDateTime(history.performedAt)}
                          </p>
                          {history.remarks && (
                            <p className="text-sm">{history.remarks}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-base-content/50">
                    No review history available.
                  </p>
                )}
              </section>

              {/* Record Information */}
              <section>
                <SectionTitle>Record Information</SectionTitle>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <DetailItem
                    label="Serial Number"
                    value={selectedTestimonial.serialNumber}
                  />
                  <DetailItem
                    label="Created At"
                    value={formatDateTime(selectedTestimonial.createdAt)}
                  />
                  <DetailItem
                    label="Last Updated"
                    value={formatDateTime(selectedTestimonial.updatedAt)}
                  />
                  <DetailItem
                    label="Published At"
                    value={formatDateTime(selectedTestimonial.publishedAt)}
                  />
                </div>

                {selectedTestimonial.cancellationReason && (
                  <div className="mt-4 rounded-lg bg-gray-100 p-3">
                    <p className="text-sm font-semibold">Cancellation Reason</p>
                    <p className="text-sm mt-1">
                      {selectedTestimonial.cancellationReason}
                    </p>
                  </div>
                )}

                {selectedTestimonial.revocationReason && (
                  <div className="mt-4 rounded-lg bg-red-50 text-red-800 p-3">
                    <p className="text-sm font-semibold">Revocation Reason</p>
                    <p className="text-sm mt-1">
                      {selectedTestimonial.revocationReason}
                    </p>
                  </div>
                )}

                {selectedTestimonial && (
                  <>
                    <DetailItem
                      label="Purpose"
                      value={selectedTestimonial.purpose}
                    />
                  </>
                )}
              </section>
            </div>
          )}
        </Modal>

        {/* EDIT TESTIMONIAL MODAL */}

        <Modal
          isOpen={isOpenFormModal}
          onClose={handleCloseTestimonialModal}
          title={isEditing ? "Update Testimonial" : "Create Testimonial"}
          className="max-w-3xl"
        >
          <div className="space-y-6 p-1">
            <p className="text-sm text-base-content/60">
              {isEditing
                ? "Update the purpose and testimonial content. Student details are shown from the selected student."
                : "Student details are filled from the selected student. Enter the purpose and testimonial content below."}
            </p>
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 bg-base-200/50 rounded-xl p-4">
                {selectedTestimonial?.studentSnapshot.photo?.url ||
                selectedStudent?.photo?.url ? (
                  <img
                    src={
                      selectedTestimonial?.studentSnapshot.photo?.url ??
                      selectedStudent?.photo?.url ??
                      ""
                    }
                    alt={
                      selectedTestimonial?.studentSnapshot.name ??
                      selectedStudent?.name ??
                      ""
                    }
                    className="w-24 h-24 rounded-xl object-cover border border-base-content/10"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-xl bg-base-300 flex items-center justify-center">
                    <LucideIcon.User size={36} />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-base-content/10 bg-base-300/10 p-4">
                <Input
                  name="studentName"
                  label="Student Name"
                  value={
                    formStudentSnapshot?.name ?? selectedStudent?.name ?? ""
                  }
                  readOnly
                />
                <Input
                  name="studentId"
                  label="Student ID"
                  value={
                    formStudentSnapshot?.studentId ??
                    selectedStudent?.studentId ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="academicSession"
                  label="Admission Session"
                  value={
                    formStudentSnapshot?.academicSession ??
                    selectedStudent?.academicSession ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="dateOfBirth"
                  label="Date of Birth"
                  value={formatDate(
                    formStudentSnapshot?.dateOfBirth ??
                      selectedStudent?.dateOfBirth,
                  )}
                  readOnly
                />
                <Input
                  name="gender"
                  label="Gender"
                  value={
                    formStudentSnapshot?.gender ?? selectedStudent?.gender ?? ""
                  }
                  readOnly
                />
                <Input
                  name="studentEmail"
                  label="Student Email"
                  value={
                    formStudentSnapshot?.studentEmail ??
                    selectedStudent?.studentEmail ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="fatherName"
                  label="Father's Name"
                  value={
                    formStudentSnapshot?.fatherName ??
                    selectedStudent?.fatherName ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="fatherOccupation"
                  label="Father's Occupation"
                  value={
                    formStudentSnapshot?.fatherOccupation ??
                    selectedStudent?.fatherOccupation ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="motherName"
                  label="Mother's Name"
                  value={
                    formStudentSnapshot?.motherName ??
                    selectedStudent?.motherName ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="motherOccupation"
                  label="Mother's Occupation"
                  value={
                    formStudentSnapshot?.motherOccupation ??
                    selectedStudent?.motherOccupation ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="birthRegistrationNumber"
                  label="Birth Registration Number"
                  value={
                    formStudentSnapshot?.birthRegistrationNumber ??
                    selectedStudent?.birthRegistrationNumber ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="className"
                  label="Class"
                  value={
                    formStudentSnapshot?.className ??
                    selectedAcademicRecord?.className ??
                    selectedStudent?.className ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="group"
                  label="Group"
                  value={
                    formStudentSnapshot?.group ??
                    selectedAcademicRecord?.group ??
                    selectedStudent?.group ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="section"
                  label="Section"
                  value={
                    formStudentSnapshot?.section ??
                    selectedAcademicRecord?.section ??
                    selectedStudent?.section ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="rollNumber"
                  label="Roll Number"
                  value={
                    formStudentSnapshot?.roll ??
                    selectedAcademicRecord?.rollNumber ??
                    selectedStudent?.rollNumber ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="boardRegistrationNumber"
                  label="Board Registration Number"
                  value={
                    formStudentSnapshot?.registrationNumber ??
                    selectedStudent?.boardRegistrationNumber ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="boardRollNumber"
                  label="Board Roll Number"
                  value={
                    formStudentSnapshot?.boardRollNumber ??
                    selectedStudent?.boardRollNumber ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="registrationYear"
                  label="Registration Year"
                  value={
                    formStudentSnapshot?.registrationYear?.toString() ??
                    selectedStudent?.registrationYear?.toString() ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="educationBoard"
                  label="Education Board"
                  value={
                    formStudentSnapshot?.educationBoard ??
                    selectedStudent?.educationBoard ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="admissionDate"
                  label="Admission Date"
                  value={formatDate(
                    formStudentSnapshot?.admissionDate ??
                      selectedStudent?.admissionDate,
                  )}
                  readOnly
                />
                <Input
                  name="presentAddress"
                  label="Present Address"
                  value={
                    formStudentSnapshot?.presentAddress ??
                    selectedStudent?.presentAddress ??
                    ""
                  }
                  readOnly
                />
                <Input
                  name="permanentAddress"
                  label="Permanent Address"
                  value={
                    formStudentSnapshot?.permanentAddress ??
                    selectedStudent?.permanentAddress ??
                    ""
                  }
                  readOnly
                />
                <Input
                  label="Subjects"
                  name="subjects"
                  value={
                    selectedAcademicRecord?.subjects
                      .map((subject) => subject.subjectName)
                      .join(", ") ??
                    selectedTestimonial?.subjects
                      .map((subject) => subject.subjectName)
                      .join(", ") ??
                    ""
                  }
                  readOnly
                  className="sm:col-span-2"
                />
              </div>

              {/* Form to edit testimonial content */}
              <div className="">
                <form onSubmit={handleSubmit}>
                  <div className="space-y-2">
                    {!selectedTestimonial && (
                      <>
                        {validationErrors.studentId && (
                          <p className="text-sm text-error mt-1">
                            {validationErrors.studentId}
                          </p>
                        )}
                        <label
                          htmlFor="examination"
                          className="block text-sm font-medium text-base-content/70"
                        >
                          Examination
                        </label>
                        <input
                          type="text"
                          id="examination"
                          name="examination"
                          value={formData?.examination ?? ""}
                          onChange={handleChange}
                          className="w-full rounded-md border border-base-content/20 bg-base-100 px-3 py-2 text-sm shadow-sm placeholder:text-base-content/50 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <Input
                          label="Result"
                          type="text"
                          name="result"
                          onChange={handleChange}
                          placeholder="Result [GPA-5.00]"
                          value={formData?.result ?? ""}
                        />
                        <Input
                          label="Leaving date"
                          type="date"
                          name="leavingDate"
                          onChange={handleChange}
                          value={formData.leavingDate ?? undefined}
                        />
                      </>
                    )}
                    <label
                      htmlFor="purpose"
                      className="block text-sm font-medium text-base-content/70"
                    >
                      Purpose
                    </label>
                    <input
                      type="text"
                      id="purpose"
                      name="purpose"
                      value={formData?.purpose ?? ""}
                      onChange={handleChange}
                      className="w-full rounded-md border border-base-content/20 bg-base-100 px-3 py-2 text-sm shadow-sm placeholder:text-base-content/50 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                    {validationErrors.purpose && (
                      <p className="text-sm text-error mt-1">
                        {validationErrors.purpose}
                      </p>
                    )}
                    <label
                      htmlFor="testimonialContent"
                      className="block text-sm font-medium text-base-content/70"
                    >
                      Testimonial Content
                    </label>
                    <textarea
                      id="testimonialContent"
                      name="testimonialContent"
                      value={formData?.testimonialContent ?? ""}
                      onChange={handleChange}
                      className="w-full rounded-md border border-base-content/20 bg-base-100 px-3 py-2 text-sm shadow-sm placeholder:text-base-content/50 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                    {validationErrors.testimonialContent && (
                      <p className="text-sm text-error mt-1">
                        {validationErrors.testimonialContent}
                      </p>
                    )}
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button
                      type="button"
                      variant="warning"
                      onClick={handleCloseTestimonialModal}
                    >
                      <LucideIcon.XCircle size={16} /> Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <LucideIcon.Loader size={16} className="animate-spin" />
                      ) : isEditing ? (
                        <LucideIcon.Edit size={16} />
                      ) : (
                        <LucideIcon.UploadCloudIcon size={16} />
                      )}
                      {isSubmitting
                        ? "Saving..."
                        : isEditing
                          ? "Update"
                          : "Create"}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </Modal>

        {/*ACTION MODAL FOR SETTING REMARKS ON CRUD (one modal multiple messages)*/}

        {actionModal.isOpen && actionModal.action && (
          <Modal
            isOpen={actionModal.isOpen}
            onClose={closeActionModal}
            title={getActionConfig(actionModal.action).title}
          >
            <div className="space-y-4">
              <p className="text-sm text-base-content/70">
                {getActionConfig(actionModal.action).description}
              </p>

              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder={getActionConfig(actionModal.action).placeholder}
                rows={5}
                className="textarea textarea-bordered w-full"
              />

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="warning"
                  size="xs"
                  icon={LucideIcon.XCircle}
                  onClick={closeActionModal}
                >
                  Cancel
                </Button>

                <Button
                  type="button"
                  variant="primary"
                  size="xs"
                  disabled={!remarks.trim() || isSubmitting}
                  onClick={() => void handleTestimonialAction()}
                >
                  <LucideIcon.RefreshCcw size={16} />
                  {getActionConfig(actionModal.action).submitText}
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </QueryStateHandler>
    </>
  );
};

export default TestimonialManagementPage;
